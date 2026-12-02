package com.university.platform.user.service;

import com.university.platform.user.entity.*;
import com.university.platform.user.repository.UniversityAnnouncementRepository;
import com.university.platform.user.repository.UniversityRepository;
import com.university.platform.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UniversityRepository universityRepository;
    private final UniversityAnnouncementRepository announcementRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) return;

        University bennett = universityRepository.save(University.builder()
                .name("Bennett University")
                .shortName("BU")
                .domain("bennett.edu.in")
                .location("Greater Noida, Uttar Pradesh")
                .website("https://www.bennett.edu.in")
                .description("Established by The Times Group, Bennett University is a premier research-driven university in Greater Noida. Leadership: Chancellor Mr. Vineet Jain, Pro-Chancellor Ms. Revati Jain, and Vice Chancellor Prof. (Dr.) Raj Singh.")
                .verified(true)
                .verifiedAt(Instant.now())
                .departments(List.of(
                        "School of Computer Science Engineering & Technology (SCSET)",
                        "School of Engineering & Applied Sciences (SEAS)",
                        "School of Management (SOM)",
                        "Times School of Media (TSOM)",
                        "School of Law (SOL)"
                ))
                .communities(List.of(
                        "B.Tech CSE Batch '26",
                        "B.Tech CSE Batch '27",
                        "Bennett AI & Robotics Society",
                        "Bennett E-Cell",
                        "ACM Bennett Chapter"
                ))
                .build());

        University stanford = universityRepository.save(University.builder()
                .name("Stanford University")
                .shortName("Stanford")
                .domain("stanford.edu")
                .location("Stanford, CA")
                .website("https://www.stanford.edu")
                .description("Global partner research institution in Silicon Valley.")
                .verified(true)
                .verifiedAt(Instant.now())
                .departments(List.of("Computer Science", "Data Science", "Bioengineering"))
                .communities(List.of("Class of 2026", "Stanford Founders"))
                .build());

        University apex = universityRepository.save(University.builder()
                .name("Apex Institute of Technology")
                .shortName("AIT")
                .domain("apex.edu")
                .location("Noida, UP")
                .website("https://www.apex.edu")
                .description("Engineering institute awaiting platform verification.")
                .verified(false)
                .departments(List.of("Software Engineering", "Cloud & Distributed Systems"))
                .communities(List.of("Class of 2026", "HackApex Club"))
                .build());

        String defaultPw = passwordEncoder.encode("password123");

        userRepository.save(User.builder()
                .email("admin@sphere.edu")
                .passwordHash(defaultPw)
                .fullName("Sphere Platform Admin")
                .role(Role.PLATFORM_ADMIN)
                .headline("Platform Administrator at Sphere")
                .bio("Overseeing university verification, trust & safety, and platform operations.")
                .verified(true)
                .active(true)
                .build());

        User vcUser = userRepository.save(User.builder()
                .email("vc@bennett.edu.in")
                .passwordHash(defaultPw)
                .fullName("Prof. (Dr.) Raj Singh")
                .role(Role.UNIVERSITY_ADMIN)
                .headline("Vice Chancellor at Bennett University | Academic Leadership & Innovation")
                .bio("Leading Bennett University's vision under Chancellor Mr. Vineet Jain and Pro-Chancellor Ms. Revati Jain to foster research, entrepreneurship, and industry-ready graduates.")
                .universityId(bennett.getId())
                .universityName(bennett.getName())
                .universityVerified(true)
                .department("Office of the Vice Chancellor")
                .verified(true)
                .active(true)
                .build());

        bennett.setAdminUserId(vcUser.getId());
        universityRepository.save(bennett);

        userRepository.save(User.builder()
                .email("parth@bennett.edu.in")
                .passwordHash(defaultPw)
                .fullName("Parth Tikariya")
                .role(Role.STUDENT)
                .headline("B.Tech CSE '26 at Bennett University | Distributed Systems & Full-Stack")
                .bio("Computer Science undergraduate at SCSET, Bennett University. Building scalable Java microservices, React apps, and competing in hackathons.")
                .universityId(bennett.getId())
                .universityName(bennett.getName())
                .universityVerified(true)
                .degree("B.Tech Computer Science & Engineering")
                .department("School of Computer Science Engineering & Technology (SCSET)")
                .graduationYear(2026)
                .skills(List.of("Java", "Spring Boot", "React", "TypeScript", "PostgreSQL", "Docker"))
                .achievements(List.of("1st Place — Bennovate Hackathon 2025", "Dean's Merit Scholarship — Bennett University"))
                .projects(List.of(
                        new ProjectItem("BennettPulse", "Campus event & peer study-group platform for Bennett University students.", "https://github.com/example/bennettpulse", "React, Spring Boot, PostgreSQL"),
                        new ProjectItem("PulseDB", "Lightweight Raft-based key-value store built in Java 21.", "https://github.com/example/pulsedb", "Java 21, Netty")
                ))
                .experiences(List.of(
                        new ExperienceItem("Software Engineering Intern", "Times Internet", "Summer 2025", "Built high-throughput APIs and telemetry pipelines.")
                ))
                .verified(true)
                .active(true)
                .build());

        userRepository.save(User.builder()
                .email("ananya@bennett.edu.in")
                .passwordHash(defaultPw)
                .fullName("Ananya Verma")
                .role(Role.ALUMNI)
                .headline("Senior ML Engineer at DeepVector | Bennett University CSE '22")
                .bio("Bennett University alumna mentoring SCSET students in ML systems, research internships, and technical interviews.")
                .universityId(bennett.getId())
                .universityName(bennett.getName())
                .universityVerified(true)
                .degree("B.Tech Computer Science & Engineering")
                .department("School of Computer Science Engineering & Technology (SCSET)")
                .graduationYear(2022)
                .companyName("DeepVector")
                .skills(List.of("Python", "PyTorch", "Distributed Training", "Kubernetes", "System Design"))
                .achievements(List.of("Gold Medalist — Bennett University Class of 2022", "Published at NeurIPS 2024"))
                .experiences(List.of(
                        new ExperienceItem("Senior ML Engineer", "DeepVector", "2023 – Present", "Leading inference optimization for multimodal models.")
                ))
                .verified(true)
                .active(true)
                .build());

        userRepository.save(User.builder()
                .email("rohan@apex.edu")
                .passwordHash(defaultPw)
                .fullName("Rohan Mehta")
                .role(Role.STUDENT)
                .headline("Software Engineering '27 at Apex Institute | Full-Stack Builder")
                .bio("Passionate about developer tools, hackathons, and open-source software.")
                .universityId(apex.getId())
                .universityName(apex.getName())
                .universityVerified(false)
                .degree("B.Tech Software Engineering")
                .department("Software Engineering")
                .graduationYear(2027)
                .skills(List.of("TypeScript", "Next.js", "Node.js", "Python", "Tailwind CSS"))
                .verified(false)
                .active(true)
                .build());

        userRepository.save(User.builder()
                .email("recruiter@timesinternet.in")
                .passwordHash(defaultPw)
                .fullName("Sophia Chen")
                .role(Role.RECRUITER)
                .headline("University Talent Partner at Times Internet")
                .bio("Hiring Bennett University & partner campus graduates for SWE, Data Science, and Product roles.")
                .companyName("Times Internet")
                .recruiterTitle("University Talent Partner")
                .skills(List.of("Campus Recruiting", "Technical Hiring", "Early Career Programs"))
                .verified(true)
                .active(true)
                .build());

        announcementRepository.save(UniversityAnnouncement.builder()
                .universityId(bennett.getId())
                .universityName(bennett.getName())
                .authorId(vcUser.getId())
                .authorName(vcUser.getFullName())
                .title("Vice Chancellor's Address: Spring 2026 Innovation & Placement Drive")
                .content("Welcome to the new semester at Bennett University! Under the guidance of Chancellor Mr. Vineet Jain and Pro-Chancellor Ms. Revati Jain, over 90+ tech and media partners will visit our Greater Noida campus for internships and placements.")
                .category("CAREER")
                .build());

        announcementRepository.save(UniversityAnnouncement.builder()
                .universityId(bennett.getId())
                .universityName(bennett.getName())
                .authorId(vcUser.getId())
                .authorName(vcUser.getFullName())
                .title("SCSET Undergraduate Research & AI Lab Grants Open")
                .content("Applications for Bennett University Summer 2026 Research Fellowships in AI, Cybersecurity, and Cloud Computing are now open for all B.Tech students.")
                .category("ACADEMIC")
                .build());
    }
}
