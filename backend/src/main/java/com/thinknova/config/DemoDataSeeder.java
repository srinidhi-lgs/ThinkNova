package com.thinknova.config;

import com.thinknova.auth.entity.Role;
import com.thinknova.auth.entity.User;
import com.thinknova.auth.repository.RoleRepository;
import com.thinknova.auth.repository.UserRepository;
import com.thinknova.enums.AlumniVerificationStatus;
import com.thinknova.enums.RoleType;
import com.thinknova.mentor.entity.MentorAvailabilitySlot;
import com.thinknova.mentor.entity.MentorProfile;
import com.thinknova.mentor.repository.MentorAvailabilitySlotRepository;
import com.thinknova.mentor.repository.MentorProfileRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.annotation.Profile;
import org.springframework.context.event.EventListener;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Idempotent Development Seeder for ThinkNova.
 * Ensures domain-specific verified demo alumni accounts, realistic profiles,
 * and demo availability slots are present in development environments.
 */
@Component
@Profile("dev")
@RequiredArgsConstructor
@Slf4j
public class DemoDataSeeder {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final MentorProfileRepository mentorProfileRepository;
    private final MentorAvailabilitySlotRepository slotRepository;
    private final PasswordEncoder passwordEncoder;

    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void seedDemoAccounts() {
        log.info("Starting ThinkNova Demo Data Seeder for Development Environment...");

        Role alumniRole = roleRepository.findByName(RoleType.ALUMNI)
                .orElseThrow(() -> new IllegalStateException("ALUMNI role not found in database"));
        Role studentRole = roleRepository.findByName(RoleType.STUDENT)
                .orElseThrow(() -> new IllegalStateException("STUDENT role not found in database"));

        // 1. AI / Machine Learning Alumnus
        seedAlumnus(
                "Alex", "Rivera", "alex.ai@thinknova.edu", "+14155550201",
                alumniRole,
                "Principal ML Engineer & Generative AI Angel Investor",
                "CognitiveWorks Labs",
                "Principal ML Engineer",
                2017,
                "M.S. Computer Science (AI/ML)",
                "AI / Machine Learning",
                8,
                "Engineering leader with extensive hands-on experience deploying scalable LLM architectures, RAG systems, and AI agent frameworks. Helps founders refine technical viability, GPU cost modeling, and production AI pipelines.",
                List.of("AI / Machine Learning", "LLM Orchestration", "Python", "Vector Databases", "MLOps", "Model Fine-Tuning", "Deep Learning", "TensorFlow", "PyTorch"),
                List.of("Technical Feasibility", "AI Cost Optimization", "System Scalability", "MVP Architecture", "AI Ethics"),
                AlumniVerificationStatus.VERIFIED
        );

        // 2. Web Development / Full Stack Alumnus
        seedAlumnus(
                "Liam", "Zhao", "liam.webdev@thinknova.edu", "+14155550202",
                alumniRole,
                "Senior Full Stack Architect & Ex-Tech Lead at Vercel",
                "StackForge Systems",
                "Senior Full Stack Architect",
                2018,
                "B.S. Software Engineering",
                "Web Development / Full Stack",
                7,
                "Full-stack architect with 7+ years building enterprise React and Node.js microservices. Mentors student founders on modern component architecture, rapid MVP iteration, responsive UI, and clean API design.",
                List.of("Web Development / Full Stack", "React", "Node.js", "TypeScript", "Next.js", "GraphQL", "PostgreSQL", "Tailwind CSS", "REST APIs", "System Architecture"),
                List.of("Full Stack Architecture", "Frontend Performance", "API Design", "MVP Prototyping", "Scalable Web Apps"),
                AlumniVerificationStatus.VERIFIED
        );

        // 3. Data Science / Analytics Alumnus
        seedAlumnus(
                "Maya", "Lin", "maya.data@thinknova.edu", "+14155550203",
                alumniRole,
                "Head of Data Science & Predictive Analytics Lead",
                "InsightPulse Analytics",
                "Head of Data Science",
                2016,
                "M.S. Data Science & Business Analytics",
                "Data Science / Analytics",
                9,
                "Lead data scientist specializing in customer intelligence, predictive analytics, and experimentation frameworks. Helps early-stage startups establish actionable KPI metrics, data governance, and analytics pipelines.",
                List.of("Data Science / Analytics", "Data Science", "Python", "SQL", "Predictive Modeling", "Pandas", "Tableau", "Statistical Analysis", "A/B Testing", "Data Pipelines"),
                List.of("Data-Driven Growth", "Predictive Analytics", "Metrics & KPIs", "Customer Segmentation", "BI Dashboards"),
                AlumniVerificationStatus.VERIFIED
        );

        // 4. Cybersecurity Alumnus
        seedAlumnus(
                "Elena", "Rostova", "elena.cyber@thinknova.edu", "+14155550204",
                alumniRole,
                "Chief Information Security Officer & Cyber Mentor",
                "DefendGrid Security",
                "Chief Information Security Officer",
                2013,
                "B.S. Information Systems & Cybersecurity",
                "Cybersecurity",
                12,
                "12+ years specializing in zero-trust architectures, infrastructure hardening, and enterprise procurement defense. Mentors founders targeting enterprise B2B customers with stringent infosec and compliance requirements.",
                List.of("Cybersecurity", "Zero Trust Security", "Cloud Infrastructure", "API Security", "Penetration Testing", "SOC2 Certification", "Data Encryption"),
                List.of("Security Architecture", "Enterprise Compliance", "B2B Trust Engineering", "Threat Modeling", "Audit Readiness"),
                AlumniVerificationStatus.VERIFIED
        );

        // 5. Cloud / DevOps Alumnus
        seedAlumnus(
                "Vikram", "Sharma", "vikram.cloud@thinknova.edu", "+14155550205",
                alumniRole,
                "Principal Cloud Architect & DevOps Consultant",
                "CloudScale Infrastructure",
                "Principal Cloud Architect",
                2015,
                "B.S. Computer Engineering & Cloud Systems",
                "Cloud / DevOps",
                9,
                "Cloud infrastructure expert with 9+ years managing multi-region Kubernetes clusters on AWS and GCP. Guides founders through scalable cloud architecture, CI/CD automation, and cloud cost containment.",
                List.of("Cloud / DevOps", "AWS", "Kubernetes", "Docker", "DevOps", "Terraform", "CI/CD Pipelines", "GCP", "Microservices", "Site Reliability"),
                List.of("Cloud Migration", "Kubernetes Orchestration", "Infrastructure as Code", "Cost Optimization", "High Availability"),
                AlumniVerificationStatus.VERIFIED
        );

        // 6. Business / Entrepreneurship Alumnus
        seedAlumnus(
                "Rachel", "Morgan", "rachel.business@thinknova.edu", "+14155550206",
                alumniRole,
                "Serial Founder (2x Exit), SaaS Venture Partner & Incubation Advisor",
                "Apex Venture Studio",
                "Managing Partner & Venture Advisor",
                2014,
                "B.A. Economics & MBA",
                "Business / Entrepreneurship",
                10,
                "Serial entrepreneur with 2 successful venture-backed tech exits. Mentors early-stage founders on unit economics, investor pitches, customer discovery interviews, and zero-to-one go-to-market strategies.",
                List.of("Business / Entrepreneurship", "Business Strategy", "Entrepreneurship", "Go-to-Market", "B2B SaaS Sales", "Unit Economics", "Pitch Decks", "Fundraising", "Pricing Strategy"),
                List.of("Venture Fundraising", "Customer Discovery", "Business Model Design", "Product-Market Fit", "Investor Relations"),
                AlumniVerificationStatus.VERIFIED
        );

        // 7. Unverified Alumnus for negative testing
        seedAlumnus(
                "Jason", "Cole", "jason.unverified@thinknova.edu", "+14155550207",
                alumniRole,
                "Junior ML Engineer & New Alumni Registrant",
                "NexGen AI Labs",
                "Junior ML Engineer",
                2023,
                "B.S. Artificial Intelligence",
                "AI / Machine Learning",
                2,
                "Recent graduate eager to mentor first-year student builders on basic Python and neural network prototypes.",
                List.of("AI / Machine Learning", "Python", "PyTorch", "Basic NLP"),
                List.of("Student Mentoring", "Intro to ML"),
                AlumniVerificationStatus.PENDING
        );

        // 8. Demo Student
        seedStudent("Alex", "Student", "alex.student@thinknova.edu", "+14155550208", studentRole);

        log.info("ThinkNova Demo Data Seeding completed successfully.");
    }

    private void seedAlumnus(
            String firstName, String lastName, String email, String phone,
            Role role,
            String headline, String company, String jobTitle, int gradYear, String degree,
            String industryDomain, int yearsExp, String bio,
            List<String> skills, List<String> expertise,
            AlumniVerificationStatus verificationStatus) {

        User user = userRepository.findByEmail(email).orElseGet(() -> {
            log.info("Creating demo alumni account: {}", email);
            User newUser = User.builder()
                    .firstName(firstName)
                    .lastName(lastName)
                    .email(email)
                    .phoneNumber(phone)
                    .password(passwordEncoder.encode("Password@123"))
                    .role(role)
                    .isActive(true)
                    .emailVerified(true)
                    .build();
            return userRepository.save(newUser);
        });

        // Ensure user is active and has ALUMNI role
        user.setActive(true);
        user.setEmailVerified(true);
        user.setRole(role);
        userRepository.save(user);

        // Create or update MentorProfile
        Optional<MentorProfile> profileOpt = mentorProfileRepository.findByUserIdAndIsDeletedFalse(user.getId());
        MentorProfile profile = profileOpt.orElseGet(() -> MentorProfile.builder()
                .user(user)
                .build());

        profile.setHeadline(headline);
        profile.setCompany(company);
        profile.setJobTitle(jobTitle);
        profile.setGraduationYear(gradYear);
        profile.setDegree(degree);
        profile.setIndustryDomain(industryDomain);
        profile.setYearsOfExperience(yearsExp);
        profile.setBio(bio);
        profile.setSkills(skills);
        profile.setExpertiseAreas(expertise);
        profile.setVerificationStatus(verificationStatus);
        profile.setAvailableForMentoring(true);
        profile.setMaxActiveMentees(4);
        profile.setVerifiedAt(verificationStatus == AlumniVerificationStatus.VERIFIED ? LocalDateTime.now() : null);
        profile.setVerifiedBy(verificationStatus == AlumniVerificationStatus.VERIFIED ? "SYSTEM" : null);

        profile = mentorProfileRepository.save(profile);

        // Ensure at least 2 future availability slots if verified
        if (verificationStatus == AlumniVerificationStatus.VERIFIED) {
            seedAvailabilitySlotsIfMissing(profile);
        }
    }

    private void seedAvailabilitySlotsIfMissing(MentorProfile profile) {
        List<MentorAvailabilitySlot> existingSlots =
                slotRepository.findAllByMentorId(profile.getId());

        boolean hasFutureSlots = existingSlots.stream()
                .anyMatch(s -> s.getStartTime().isAfter(LocalDateTime.now()) && !s.isBooked());

        if (!hasFutureSlots) {
            LocalDateTime slot1Start = LocalDateTime.now().plusDays(1).withHour(14).withMinute(0).withSecond(0).withNano(0);
            LocalDateTime slot1End = slot1Start.plusHours(1);

            MentorAvailabilitySlot slot1 = MentorAvailabilitySlot.builder()
                    .mentor(profile)
                    .startTime(slot1Start)
                    .endTime(slot1End)
                    .isBooked(false)
                    .build();
            slotRepository.save(slot1);

            LocalDateTime slot2Start = LocalDateTime.now().plusDays(2).withHour(16).withMinute(0).withSecond(0).withNano(0);
            LocalDateTime slot2End = slot2Start.plusHours(1);

            MentorAvailabilitySlot slot2 = MentorAvailabilitySlot.builder()
                    .mentor(profile)
                    .startTime(slot2Start)
                    .endTime(slot2End)
                    .isBooked(false)
                    .build();
            slotRepository.save(slot2);

            log.info("Seeded 2 future availability slots for mentor: {}", profile.getUser().getEmail());
        }
    }

    private void seedStudent(String firstName, String lastName, String email, String phone, Role studentRole) {
        userRepository.findByEmail(email).orElseGet(() -> {
            log.info("Creating demo student account: {}", email);
            User user = User.builder()
                    .firstName(firstName)
                    .lastName(lastName)
                    .email(email)
                    .phoneNumber(phone)
                    .password(passwordEncoder.encode("Password@123"))
                    .role(studentRole)
                    .isActive(true)
                    .emailVerified(true)
                    .build();
            return userRepository.save(user);
        });
    }
}
