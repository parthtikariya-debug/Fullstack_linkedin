package com.university.platform.post.controller;

import com.university.platform.post.entity.Post;
import com.university.platform.post.entity.PostComment;
import com.university.platform.post.entity.PostLike;
import com.university.platform.post.repository.PostCommentRepository;
import com.university.platform.post.repository.PostLikeRepository;
import com.university.platform.post.repository.PostRepository;
import com.university.platform.post.security.JwtAuthHelper;
import com.university.platform.post.security.JwtAuthHelper.AuthUser;
import com.university.platform.post.service.InterServiceClient;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostRepository postRepository;
    private final PostLikeRepository postLikeRepository;
    private final PostCommentRepository postCommentRepository;
    private final JwtAuthHelper jwtAuthHelper;
    private final InterServiceClient interServiceClient;

    public record CreatePostRequest(
            @NotBlank(message = "Post content is required") String content,
            String imageUrl,
            String postType,
            String communityTag
    ) {}

    public record FeedPageResponse(
            List<PostResponse> content,
            int page,
            int size,
            long totalElements,
            int totalPages,
            boolean hasNext
    ) {}

    public record CommentRequest(@NotBlank(message = "Comment cannot be empty") String content) {}

    public record PostResponse(
            Long id,
            Long authorId,
            String authorName,
            String authorRole,
            String authorHeadline,
            String authorAvatar,
            Long universityId,
            String universityName,
            String communityTag,
            String content,
            String imageUrl,
            String postType,
            long likesCount,
            long commentsCount,
            boolean likedByMe,
            List<PostComment> comments,
            Instant createdAt,
            Instant updatedAt
    ) {}

    @GetMapping("/feed")
    public FeedPageResponse getFeed(
            @RequestParam(required = false, defaultValue = "all") String scope,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            HttpServletRequest request) {
        AuthUser user = jwtAuthHelper.optionalUser(request);
        String authHeader = request.getHeader("Authorization");
        Set<Long> connectedIds = user != null
                ? new HashSet<>(interServiceClient.getConnectedUserIds(authHeader))
                : Set.of();

        int safePage = Math.max(0, page);
        int safeSize = Math.min(50, Math.max(1, size));

        List<PostResponse> filtered = postRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(p -> {
                    if (q != null && !q.isBlank()) {
                        String query = q.toLowerCase();
                        boolean match = p.getContent().toLowerCase().contains(query)
                                || p.getAuthorName().toLowerCase().contains(query)
                                || (p.getUniversityName() != null && p.getUniversityName().toLowerCase().contains(query))
                                || (p.getCommunityTag() != null && p.getCommunityTag().toLowerCase().contains(query));
                        if (!match) return false;
                    }
                    if (user == null) return true;
                    if ("connections".equalsIgnoreCase(scope)) {
                        return p.getAuthorId().equals(user.userId()) || connectedIds.contains(p.getAuthorId());
                    }
                    if ("university".equalsIgnoreCase(scope) && user.universityId() != null) {
                        return user.universityId().equals(p.getUniversityId());
                    }
                    return true;
                })
                .sorted((a, b) -> {
                    if (user != null && "all".equalsIgnoreCase(scope)) {
                        int scoreA = priorityScore(a, user, connectedIds);
                        int scoreB = priorityScore(b, user, connectedIds);
                        if (scoreA != scoreB) return Integer.compare(scoreB, scoreA);
                    }
                    return b.getCreatedAt().compareTo(a.getCreatedAt());
                })
                .map(p -> toResponse(p, user != null ? user.userId() : null))
                .toList();

        long totalElements = filtered.size();
        int totalPages = (int) Math.ceil((double) totalElements / safeSize);
        int fromIndex = Math.min(safePage * safeSize, filtered.size());
        int toIndex = Math.min(fromIndex + safeSize, filtered.size());
        List<PostResponse> pageContent = filtered.subList(fromIndex, toIndex);
        boolean hasNext = toIndex < totalElements;

        return new FeedPageResponse(pageContent, safePage, safeSize, totalElements, totalPages, hasNext);
    }

    private int priorityScore(Post p, AuthUser user, Set<Long> connectedIds) {
        if (p.getAuthorId().equals(user.userId()) || connectedIds.contains(p.getAuthorId())) return 2;
        if (user.universityId() != null && user.universityId().equals(p.getUniversityId())) return 1;
        return 0;
    }

    @GetMapping("/user/{userId}")
    public List<PostResponse> getByUser(@PathVariable Long userId, HttpServletRequest request) {
        AuthUser me = jwtAuthHelper.optionalUser(request);
        Long viewerId = me != null ? me.userId() : null;
        return postRepository.findByAuthorIdOrderByCreatedAtDesc(userId).stream()
                .map(p -> toResponse(p, viewerId))
                .toList();
    }

    @GetMapping("/university/{universityId}")
    public List<PostResponse> getByUniversity(@PathVariable Long universityId, HttpServletRequest request) {
        AuthUser me = jwtAuthHelper.optionalUser(request);
        Long viewerId = me != null ? me.userId() : null;
        return postRepository.findByUniversityIdOrderByCreatedAtDesc(universityId).stream()
                .map(p -> toResponse(p, viewerId))
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PostResponse createPost(@Valid @RequestBody CreatePostRequest req, HttpServletRequest request) {
        AuthUser user = jwtAuthHelper.requireUser(request);
        InterServiceClient.UserSummary authorProfile = interServiceClient.getUserProfile(user.userId());

        String type = req.postType();
        if (type == null || type.isBlank()) {
            type = (req.imageUrl() != null && !req.imageUrl().isBlank()) ? "IMAGE" : "TEXT";
        }

        Post post = Post.builder()
                .authorId(user.userId())
                .authorName(authorProfile != null && authorProfile.fullName() != null ? authorProfile.fullName() : user.fullName())
                .authorRole(authorProfile != null && authorProfile.role() != null ? authorProfile.role() : user.role())
                .authorHeadline(authorProfile != null ? authorProfile.headline() : null)
                .authorAvatar(authorProfile != null ? authorProfile.profilePictureUrl() : null)
                .universityId(authorProfile != null ? authorProfile.universityId() : user.universityId())
                .universityName(authorProfile != null ? authorProfile.universityName() : user.universityName())
                .communityTag(req.communityTag())
                .content(req.content().trim())
                .imageUrl(req.imageUrl())
                .postType(type)
                .build();
        return toResponse(postRepository.save(post), user.userId());
    }

    @PutMapping("/{id}")
    public PostResponse updatePost(@PathVariable Long id,
                                   @Valid @RequestBody CreatePostRequest req,
                                   HttpServletRequest request) {
        AuthUser user = jwtAuthHelper.requireUser(request);
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Post not found"));
        if (!post.getAuthorId().equals(user.userId()) && !"PLATFORM_ADMIN".equals(user.role())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not authorized to edit this post");
        }
        post.setContent(req.content().trim());
        if (req.imageUrl() != null) post.setImageUrl(req.imageUrl());
        if (req.communityTag() != null) post.setCommunityTag(req.communityTag());
        if (req.postType() != null) post.setPostType(req.postType());
        return toResponse(postRepository.save(post), user.userId());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void deletePost(@PathVariable Long id, HttpServletRequest request) {
        AuthUser user = jwtAuthHelper.requireUser(request);
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Post not found"));
        if (!post.getAuthorId().equals(user.userId()) && !"PLATFORM_ADMIN".equals(user.role())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not authorized to delete this post");
        }
        postLikeRepository.deleteByPostId(id);
        postCommentRepository.deleteByPostId(id);
        postRepository.delete(post);
    }

    @PostMapping("/{id}/like")
    @Transactional
    public PostResponse toggleLike(@PathVariable Long id, HttpServletRequest request) {
        AuthUser user = jwtAuthHelper.requireUser(request);
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Post not found"));

        var existing = postLikeRepository.findByPostIdAndUserId(id, user.userId());
        if (existing.isPresent()) {
            postLikeRepository.delete(existing.get());
        } else {
            postLikeRepository.save(PostLike.builder().postId(id).userId(user.userId()).build());
            interServiceClient.sendNotification(
                    post.getAuthorId(),
                    user.userId(),
                    user.fullName(),
                    "POST_LIKE",
                    "New Like on Your Post",
                    user.fullName() + " liked your post on Sphere.",
                    "/"
            );
        }
        return toResponse(post, user.userId());
    }

    @PostMapping("/{id}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    public PostResponse addComment(@PathVariable Long id,
                                   @Valid @RequestBody CommentRequest req,
                                   HttpServletRequest request) {
        AuthUser user = jwtAuthHelper.requireUser(request);
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Post not found"));

        postCommentRepository.save(PostComment.builder()
                .postId(id)
                .authorId(user.userId())
                .authorName(user.fullName())
                .authorRole(user.role())
                .content(req.content().trim())
                .build());

        interServiceClient.sendNotification(
                post.getAuthorId(),
                user.userId(),
                user.fullName(),
                "POST_COMMENT",
                "New Comment on Your Post",
                user.fullName() + " commented: \"" + (req.content().length() > 60 ? req.content().substring(0, 57) + "..." : req.content()) + "\"",
                "/"
        );
        return toResponse(post, user.userId());
    }

    private PostResponse toResponse(Post p, Long viewerId) {
        long likesCount = postLikeRepository.countByPostId(p.getId());
        List<PostComment> comments = postCommentRepository.findByPostIdOrderByCreatedAtAsc(p.getId());
        boolean likedByMe = viewerId != null && postLikeRepository.existsByPostIdAndUserId(p.getId(), viewerId);
        return new PostResponse(
                p.getId(),
                p.getAuthorId(),
                p.getAuthorName(),
                p.getAuthorRole(),
                p.getAuthorHeadline(),
                p.getAuthorAvatar(),
                p.getUniversityId(),
                p.getUniversityName(),
                p.getCommunityTag(),
                p.getContent(),
                p.getImageUrl(),
                p.getPostType(),
                likesCount,
                comments.size(),
                likedByMe,
                comments,
                p.getCreatedAt(),
                p.getUpdatedAt()
        );
    }
}
