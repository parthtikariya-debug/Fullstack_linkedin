package com.university.platform.post.service;

import com.university.platform.post.entity.Event;
import com.university.platform.post.entity.JobListing;
import com.university.platform.post.entity.Post;
import com.university.platform.post.repository.EventRepository;
import com.university.platform.post.repository.JobListingRepository;
import com.university.platform.post.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class PostDataSeeder implements CommandLineRunner {

    private final PostRepository postRepository;
    private final JobListingRepository jobRepository;
    private final EventRepository eventRepository;

    @Override
    public void run(String... args) {
        if (postRepository.count() == 0) {
            postRepository.save(Post.builder()
                    .authorId(3L)
                    .authorName("Parth Tikariya")
                    .authorRole("STUDENT")
                    .authorHeadline("B.Tech CSE '26 at Bennett University | Distributed Systems & Full-Stack")
                    .universityId(1L)
                    .universityName("Bennett University")
                    .communityTag("B.Tech CSE Batch '26")
                    .postType("PROJECT")
                    .content("Excited to share BennettPulse — a campus event & peer study-group platform we built at Bennett University! Powered by React, Spring Boot microservices, and PostgreSQL. Looking for feedback from fellow SCSET students and alumni!")
                    .build());

            postRepository.save(Post.builder()
                    .authorId(4L)
                    .authorName("Ananya Verma")
                    .authorRole("ALUMNI")
                    .authorHeadline("Senior ML Engineer at DeepVector | Bennett University CSE '22")
                    .universityId(1L)
                    .universityName("Bennett University")
                    .communityTag("Bennett AI & Robotics Society")
                    .postType("TEXT")
                    .content("To all Bennett University juniors preparing for Summer 2026 internships: focus on building 1–2 real, end-to-end projects you can demo live and explain deeply. Happy to review portfolios and refer Bennett students to DeepVector!")
                    .build());

            postRepository.save(Post.builder()
                    .authorId(2L)
                    .authorName("Prof. (Dr.) Raj Singh")
                    .authorRole("UNIVERSITY_ADMIN")
                    .authorHeadline("Vice Chancellor at Bennett University | Academic Leadership & Innovation")
                    .universityId(1L)
                    .universityName("Bennett University")
                    .communityTag("Bennett E-Cell")
                    .postType("ACHIEVEMENT")
                    .content("Proud to congratulate our 14 Bennett University student startup teams selected for the Bennett Hatchery Seed Grants this semester! Wishing you all continued excellence.")
                    .build());

            postRepository.save(Post.builder()
                    .authorId(3L)
                    .authorName("Parth Tikariya")
                    .authorRole("STUDENT")
                    .authorHeadline("B.Tech CSE '26 at Bennett University | Distributed Systems & Full-Stack")
                    .universityId(1L)
                    .universityName("Bennett University")
                    .communityTag("ACM Bennett Chapter")
                    .postType("ACHIEVEMENT")
                    .content("Wrapped up our 48-hour sprint for Bennovate 2026 prep! Built a distributed key-value store (PulseDB) in Java 21 with Raft consensus and a live React telemetry dashboard. Huge shoutout to our SCSET lab mentors.")
                    .build());

            postRepository.save(Post.builder()
                    .authorId(4L)
                    .authorName("Ananya Verma")
                    .authorRole("ALUMNI")
                    .authorHeadline("Senior ML Engineer at DeepVector | Bennett University CSE '22")
                    .universityId(1L)
                    .universityName("Bennett University")
                    .communityTag("SCSET Placements")
                    .postType("TEXT")
                    .content("Hosting a live System Design & Microservices AMA for Bennett University 3rd-year students this Saturday! Drop your questions on Spring Cloud, API Gateways, or backend interviews in the comments.")
                    .build());

            postRepository.save(Post.builder()
                    .authorId(2L)
                    .authorName("Prof. (Dr.) Raj Singh")
                    .authorRole("UNIVERSITY_ADMIN")
                    .authorHeadline("Vice Chancellor at Bennett University | Academic Leadership & Innovation")
                    .universityId(1L)
                    .universityName("Bennett University")
                    .communityTag("Bennett University")
                    .postType("TEXT")
                    .content("Delighted to welcome Times Internet, DeepVector AI, and 90+ industry partners to Bennett University Greater Noida for our Spring 2026 Placement & Internship Season.")
                    .build());

            postRepository.save(Post.builder()
                    .authorId(5L)
                    .authorName("Rohan Mehta")
                    .authorRole("STUDENT")
                    .authorHeadline("Software Engineering '27 at Apex Institute | Full-Stack Builder")
                    .universityId(3L)
                    .universityName("Apex Institute of Technology")
                    .communityTag("HackApex Club")
                    .postType("PROJECT")
                    .content("Looking forward to teaming up with Bennett University builders for Bennovate 2026! If anyone needs a TypeScript / Next.js frontend engineer on their hackathon squad, feel free to connect.")
                    .build());
        }

        if (jobRepository.count() == 0) {
            jobRepository.save(JobListing.builder()
                    .recruiterId(6L)
                    .recruiterName("Sophia Chen")
                    .companyName("Times Internet")
                    .title("Software Engineering Intern (Summer 2026)")
                    .description("Join our Core Platform Engineering team in Noida / Gurugram to build high-throughput digital media & cloud systems. Open to Bennett University B.Tech CSE & IT students.")
                    .jobType("INTERNSHIP")
                    .location("Noida, Uttar Pradesh")
                    .remote(false)
                    .salaryRange("₹45,000/month + PPO")
                    .skillsRequired(List.of("Java", "Spring Boot", "Distributed Systems", "PostgreSQL"))
                    .universityId(1L)
                    .universityName("Bennett University")
                    .deadline("2026-03-15")
                    .active(true)
                    .build());

            jobRepository.save(JobListing.builder()
                    .recruiterId(6L)
                    .recruiterName("Sophia Chen")
                    .companyName("Times Internet")
                    .title("Frontend Product Engineering Intern")
                    .description("Craft responsive, accessible developer and media dashboards using React, TypeScript, and Tailwind CSS.")
                    .jobType("INTERNSHIP")
                    .location("Remote (India)")
                    .remote(true)
                    .salaryRange("₹40,000/month")
                    .skillsRequired(List.of("React", "TypeScript", "Tailwind CSS"))
                    .deadline("2026-03-30")
                    .active(true)
                    .build());

            jobRepository.save(JobListing.builder()
                    .recruiterId(6L)
                    .recruiterName("Sophia Chen")
                    .companyName("DeepVector AI")
                    .title("Graduate ML Systems Engineer")
                    .description("Work on low-latency inference pipelines and model serving infrastructure for next-generation multimodal models.")
                    .jobType("FULL_TIME")
                    .location("Bengaluru, Karnataka")
                    .remote(false)
                    .salaryRange("₹22–28 LPA + ESOPs")
                    .skillsRequired(List.of("Python", "PyTorch", "Kubernetes", "C++"))
                    .universityId(1L)
                    .universityName("Bennett University")
                    .deadline("2026-04-10")
                    .active(true)
                    .build());
        }

        if (eventRepository.count() == 0) {
            eventRepository.save(Event.builder()
                    .title("Bennovate 2026 — Bennett University Annual Hackathon")
                    .description("48-hour flagship inter-university hackathon at Bennett University Greater Noida campus focused on AI, FinTech, and Smart Campus solutions.")
                    .eventType("HACKATHON")
                    .organizerId(2L)
                    .organizerName("Prof. (Dr.) Raj Singh")
                    .universityId(1L)
                    .universityName("Bennett University")
                    .location("Bennett University Campus, Greater Noida")
                    .online(false)
                    .startTime("2026-03-20 09:00 AM")
                    .endTime("2026-03-22 05:00 PM")
                    .maxAttendees(350)
                    .build());

            eventRepository.save(Event.builder()
                    .title("SCSET System Design & Microservices Workshop")
                    .description("Hands-on technical workshop led by Bennett University alumni covering API gateways, service discovery, and database scaling.")
                    .eventType("WORKSHOP")
                    .organizerId(4L)
                    .organizerName("Ananya Verma")
                    .universityId(1L)
                    .universityName("Bennett University")
                    .location("Virtual (Zoom)")
                    .online(true)
                    .meetingLink("https://zoom.us/j/bennett-workshop")
                    .startTime("2026-02-28 04:00 PM")
                    .endTime("2026-02-28 06:00 PM")
                    .maxAttendees(150)
                    .build());

            eventRepository.save(Event.builder()
                    .title("Times Group & Bennett Campus Placement Seminar")
                    .description("Meet Times Internet & partner recruiters for resume reviews, mock interviews, and internship fast-tracks.")
                    .eventType("SEMINAR")
                    .organizerId(6L)
                    .organizerName("Sophia Chen")
                    .universityId(1L)
                    .universityName("Bennett University")
                    .location("Bennett Auditorium, Block A")
                    .online(false)
                    .startTime("2026-03-05 02:00 PM")
                    .endTime("2026-03-05 03:30 PM")
                    .maxAttendees(250)
                    .build());
        }
    }
}
