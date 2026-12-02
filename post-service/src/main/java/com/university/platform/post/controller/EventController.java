package com.university.platform.post.controller;

import com.university.platform.post.entity.Event;
import com.university.platform.post.entity.EventRegistration;
import com.university.platform.post.repository.EventRegistrationRepository;
import com.university.platform.post.repository.EventRepository;
import com.university.platform.post.security.JwtAuthHelper;
import com.university.platform.post.security.JwtAuthHelper.AuthUser;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/events")
@RequiredArgsConstructor
public class EventController {

    private final EventRepository eventRepository;
    private final EventRegistrationRepository registrationRepository;
    private final JwtAuthHelper jwtAuthHelper;

    public record CreateEventRequest(
            @NotBlank String title,
            @NotBlank String description,
            String eventType,
            Long universityId,
            String universityName,
            String location,
            boolean online,
            String meetingLink,
            String startTime,
            String endTime,
            Integer maxAttendees,
            String imageUrl
    ) {}

    public record EventResponse(
            Long id,
            String title,
            String description,
            String eventType,
            Long organizerId,
            String organizerName,
            Long universityId,
            String universityName,
            String location,
            boolean online,
            String meetingLink,
            String startTime,
            String endTime,
            Integer maxAttendees,
            String imageUrl,
            long attendeeCount,
            boolean registeredByMe,
            Instant createdAt
    ) {}

    @GetMapping
    public List<EventResponse> listEvents(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Long universityId,
            HttpServletRequest request) {
        AuthUser user = jwtAuthHelper.optionalUser(request);
        Long userId = user != null ? user.userId() : null;

        return eventRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(e -> {
                    if (type != null && !type.isBlank() && !type.equalsIgnoreCase("ALL")) {
                        if (!type.equalsIgnoreCase(e.getEventType())) return false;
                    }
                    if (universityId != null && !universityId.equals(e.getUniversityId())) {
                        return false;
                    }
                    if (q != null && !q.isBlank()) {
                        String query = q.toLowerCase();
                        return e.getTitle().toLowerCase().contains(query)
                                || e.getDescription().toLowerCase().contains(query)
                                || (e.getUniversityName() != null && e.getUniversityName().toLowerCase().contains(query));
                    }
                    return true;
                })
                .map(e -> toResponse(e, userId))
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EventResponse createEvent(@Valid @RequestBody CreateEventRequest req, HttpServletRequest request) {
        AuthUser user = jwtAuthHelper.requireUser(request);
        if ("UNIVERSITY_ADMIN".equals(user.role()) && req.universityId() != null && !req.universityId().equals(user.universityId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "University administrators can only create events for their own university");
        }
        Event event = Event.builder()
                .title(req.title().trim())
                .description(req.description().trim())
                .eventType(req.eventType() != null ? req.eventType() : "WORKSHOP")
                .organizerId(user.userId())
                .organizerName(user.fullName())
                .universityId(req.universityId() != null ? req.universityId() : user.universityId())
                .universityName(req.universityName() != null ? req.universityName() : user.universityName())
                .location(req.location())
                .online(req.online())
                .meetingLink(req.meetingLink())
                .startTime(req.startTime())
                .endTime(req.endTime())
                .maxAttendees(req.maxAttendees())
                .imageUrl(req.imageUrl())
                .build();
        return toResponse(eventRepository.save(event), user.userId());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void deleteEvent(@PathVariable Long id, HttpServletRequest request) {
        AuthUser user = jwtAuthHelper.requireUser(request);
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found"));
        if (!event.getOrganizerId().equals(user.userId()) && !"PLATFORM_ADMIN".equals(user.role())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not authorized");
        }
        registrationRepository.deleteByEventId(id);
        eventRepository.delete(event);
    }

    @PostMapping("/{id}/register")
    @Transactional
    public Map<String, Object> toggleRegister(@PathVariable Long id, HttpServletRequest request) {
        AuthUser user = jwtAuthHelper.requireUser(request);
        if (!List.of("STUDENT", "ALUMNI").contains(user.role())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only students and alumni can register for events");
        }
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found"));

        var existing = registrationRepository.findByEventIdAndUserId(id, user.userId());
        boolean registered;
        if (existing.isPresent()) {
            registrationRepository.delete(existing.get());
            registered = false;
        } else {
            if (event.getMaxAttendees() != null && registrationRepository.countByEventId(id) >= event.getMaxAttendees()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Event is at full capacity");
            }
            registrationRepository.save(EventRegistration.builder()
                    .eventId(id)
                    .userId(user.userId())
                    .userName(user.fullName())
                    .userEmail(user.email())
                    .build());
            registered = true;
        }
        return Map.of(
                "registered", registered,
                "attendeeCount", registrationRepository.countByEventId(id)
        );
    }

    @GetMapping("/my-registrations")
    public List<EventResponse> myRegistrations(HttpServletRequest request) {
        AuthUser user = jwtAuthHelper.requireUser(request);
        return registrationRepository.findByUserIdOrderByRegisteredAtDesc(user.userId()).stream()
                .map(r -> eventRepository.findById(r.getEventId()).orElse(null))
                .filter(e -> e != null)
                .map(e -> toResponse(e, user.userId()))
                .toList();
    }

    private EventResponse toResponse(Event e, Long userId) {
        long count = registrationRepository.countByEventId(e.getId());
        boolean registered = userId != null && registrationRepository.existsByEventIdAndUserId(e.getId(), userId);
        return new EventResponse(
                e.getId(),
                e.getTitle(),
                e.getDescription(),
                e.getEventType(),
                e.getOrganizerId(),
                e.getOrganizerName(),
                e.getUniversityId(),
                e.getUniversityName(),
                e.getLocation(),
                e.isOnline(),
                e.getMeetingLink(),
                e.getStartTime(),
                e.getEndTime(),
                e.getMaxAttendees(),
                e.getImageUrl(),
                count,
                registered,
                e.getCreatedAt()
        );
    }
}
