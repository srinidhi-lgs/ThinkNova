package com.thinknova.mentor.service.impl;

import com.thinknova.enums.MentorshipRequestStatus;
import com.thinknova.enums.MentorshipSessionStatus;
import com.thinknova.exception.ApiException;
import com.thinknova.mentor.dto.*;
import com.thinknova.mentor.entity.MentorAvailabilitySlot;
import com.thinknova.mentor.entity.MentorProfile;
import com.thinknova.mentor.entity.MentorshipRequest;
import com.thinknova.mentor.entity.MentorshipSession;
import com.thinknova.mentor.repository.MentorAvailabilitySlotRepository;
import com.thinknova.mentor.repository.MentorProfileRepository;
import com.thinknova.mentor.repository.MentorshipRequestRepository;
import com.thinknova.mentor.repository.MentorshipSessionRepository;
import com.thinknova.mentor.service.MentorshipSchedulingService;
import com.thinknova.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Implementation of MentorshipSchedulingService managing mentor availability,
 * session bookings, clash prevention, and cancellations.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class MentorshipSchedulingServiceImpl implements MentorshipSchedulingService {

    private final MentorProfileRepository mentorProfileRepository;
    private final MentorAvailabilitySlotRepository slotRepository;
    private final MentorshipRequestRepository requestRepository;
    private final MentorshipSessionRepository sessionRepository;

    @Override
    @Transactional
    public MentorAvailabilitySlotDto createAvailabilitySlot(CreateAvailabilitySlotDto dto, CustomUserDetails currentUser) {
        MentorProfile mentor = mentorProfileRepository.findByUserIdAndIsDeletedFalse(currentUser.getId())
                .orElseThrow(() -> new ApiException("Only registered alumni mentors can publish availability slots", HttpStatus.FORBIDDEN));

        if (!dto.getStartTime().isBefore(dto.getEndTime())) {
            throw new ApiException("Slot end time must be after start time", HttpStatus.BAD_REQUEST);
        }

        if (dto.getStartTime().isBefore(LocalDateTime.now())) {
            throw new ApiException("Cannot publish an availability slot in the past", HttpStatus.BAD_REQUEST);
        }

        // Prevent overlapping slots for this mentor
        if (slotRepository.existsOverlappingSlot(mentor.getId(), dto.getStartTime(), dto.getEndTime())) {
            throw new ApiException("An availability slot overlapping with this time range already exists", HttpStatus.CONFLICT);
        }

        MentorAvailabilitySlot slot = MentorAvailabilitySlot.builder()
                .mentor(mentor)
                .startTime(dto.getStartTime())
                .endTime(dto.getEndTime())
                .isBooked(false)
                .build();

        slot = slotRepository.save(slot);
        log.info("Mentor {} published new availability slot ID: {} from {} to {}",
                mentor.getId(), slot.getId(), slot.getStartTime(), slot.getEndTime());

        return mapToSlotDto(slot);
    }

    @Override
    @Transactional(readOnly = true)
    public List<MentorAvailabilitySlotDto> getMentorAvailableSlots(UUID mentorId) {
        return slotRepository.findAvailableFutureSlots(mentorId, LocalDateTime.now())
                .stream()
                .map(this::mapToSlotDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<MentorAvailabilitySlotDto> getMyAvailabilitySlots(CustomUserDetails currentUser) {
        MentorProfile mentor = mentorProfileRepository.findByUserIdAndIsDeletedFalse(currentUser.getId())
                .orElseThrow(() -> new ApiException("Mentor profile not found", HttpStatus.FORBIDDEN));

        return slotRepository.findAllByMentorId(mentor.getId())
                .stream()
                .map(this::mapToSlotDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteAvailabilitySlot(UUID slotId, CustomUserDetails currentUser) {
        MentorAvailabilitySlot slot = slotRepository.findById(slotId)
                .orElseThrow(() -> new ApiException("Availability slot not found", HttpStatus.NOT_FOUND));

        if (!slot.getMentor().getUser().getId().equals(currentUser.getId())) {
            throw new ApiException("You are not authorized to delete this slot", HttpStatus.FORBIDDEN);
        }

        if (slot.isBooked()) {
            throw new ApiException("Cannot delete an availability slot that is already booked by a student", HttpStatus.BAD_REQUEST);
        }

        slot.setDeleted(true);
        slotRepository.save(slot);
    }

    @Override
    @Transactional
    public MentorshipSessionResponse bookSession(UUID requestId, BookSessionDto dto, CustomUserDetails currentUser) {
        MentorshipRequest request = requestRepository.findById(requestId)
                .orElseThrow(() -> new ApiException("Mentorship request not found", HttpStatus.NOT_FOUND));

        // Validate request belongs to current logged-in student
        if (!request.getStudent().getId().equals(currentUser.getId())) {
            throw new ApiException("Only the student who submitted the request can book this session", HttpStatus.FORBIDDEN);
        }

        // Validate request is in ACCEPTED status
        if (request.getStatus() != MentorshipRequestStatus.ACCEPTED) {
            throw new ApiException("Sessions can only be booked for ACCEPTED mentorship requests. Current status: " + request.getStatus(), HttpStatus.BAD_REQUEST);
        }

        // Check if a confirmed session already exists for this request
        if (sessionRepository.findByRequestIdAndIsDeletedFalse(requestId).isPresent()) {
            throw new ApiException("A session has already been booked for this mentorship request", HttpStatus.CONFLICT);
        }

        MentorAvailabilitySlot slot = slotRepository.findById(dto.getSlotId())
                .orElseThrow(() -> new ApiException("Selected availability slot not found", HttpStatus.NOT_FOUND));

        // Verify slot belongs to the assigned mentor
        if (!slot.getMentor().getId().equals(request.getMentor().getId())) {
            throw new ApiException("Selected slot does not belong to the assigned mentor for this request", HttpStatus.BAD_REQUEST);
        }

        if (slot.isBooked()) {
            throw new ApiException("Selected slot is already booked by another student", HttpStatus.CONFLICT);
        }

        if (slot.getStartTime().isBefore(LocalDateTime.now())) {
            throw new ApiException("Selected slot is in the past and cannot be booked", HttpStatus.BAD_REQUEST);
        }

        // Check for double booking conflicts on mentor side
        if (sessionRepository.existsOverlappingMentorSession(slot.getMentor().getId(), slot.getStartTime(), slot.getEndTime())) {
            throw new ApiException("The mentor already has a confirmed session during this time slot", HttpStatus.CONFLICT);
        }

        // Check for double booking conflicts on student side
        if (sessionRepository.existsOverlappingStudentSession(currentUser.getId(), slot.getStartTime(), slot.getEndTime())) {
            throw new ApiException("You already have another confirmed mentorship session during this time slot", HttpStatus.CONFLICT);
        }

        // Mark slot as booked
        slot.setBooked(true);
        slotRepository.save(slot);

        // Update request with scheduled timestamp
        request.setScheduledAt(slot.getStartTime());
        if (dto.getNotes() != null && !dto.getNotes().isBlank()) {
            request.setNotes(request.getNotes() != null ? request.getNotes() + " | " + dto.getNotes() : dto.getNotes());
        }
        requestRepository.save(request);

        // Generate meeting link with real Jitsi Meet room
        String meetingCode = "thinknova-session-" + UUID.randomUUID().toString().substring(0, 8);
        String meetingLink = "https://meet.jit.si/" + meetingCode;

        MentorshipSession session = MentorshipSession.builder()
                .request(request)
                .slot(slot)
                .mentor(request.getMentor())
                .student(request.getStudent())
                .startTime(slot.getStartTime())
                .endTime(slot.getEndTime())
                .status(MentorshipSessionStatus.CONFIRMED)
                .meetingLink(meetingLink)
                .build();

        session = sessionRepository.save(session);
        log.info("Successfully booked mentorship session ID: {} between student {} and mentor {}",
                session.getId(), session.getStudent().getId(), session.getMentor().getId());

        return mapToSessionResponse(session);
    }

    @Override
    @Transactional
    public MentorshipSessionResponse cancelSession(UUID sessionId, CancelSessionDto dto, CustomUserDetails currentUser) {
        MentorshipSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ApiException("Mentorship session not found", HttpStatus.NOT_FOUND));

        boolean isStudent = session.getStudent().getId().equals(currentUser.getId());
        boolean isMentor = session.getMentor().getUser().getId().equals(currentUser.getId());

        if (!isStudent && !isMentor) {
            throw new ApiException("You are not authorized to cancel this session", HttpStatus.FORBIDDEN);
        }

        if (session.getStatus() == MentorshipSessionStatus.CANCELLED) {
            throw new ApiException("Session is already cancelled", HttpStatus.BAD_REQUEST);
        }

        session.setStatus(MentorshipSessionStatus.CANCELLED);
        session.setCancellationReason(dto != null ? dto.getCancellationReason() : "Cancelled by participant");

        // Free up slot for rebooking
        if (session.getSlot() != null) {
            session.getSlot().setBooked(false);
            slotRepository.save(session.getSlot());
        }

        session = sessionRepository.save(session);
        log.info("Session ID: {} cancelled by user {}", session.getId(), currentUser.getUsername());

        return mapToSessionResponse(session);
    }

    @Override
    @Transactional(readOnly = true)
    public List<MentorshipSessionResponse> getMySessions(CustomUserDetails currentUser) {
        List<MentorshipSession> studentSessions = sessionRepository.findByStudentId(currentUser.getId());
        List<MentorshipSession> mentorSessions = sessionRepository.findByMentorUserId(currentUser.getId());

        List<MentorshipSession> all = new ArrayList<>(studentSessions);
        for (MentorshipSession s : mentorSessions) {
            if (!all.contains(s)) {
                all.add(s);
            }
        }

        all.sort((a, b) -> b.getStartTime().compareTo(a.getStartTime()));

        return all.stream().map(this::mapToSessionResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public MentorshipSessionResponse getSessionByRequestId(UUID requestId, CustomUserDetails currentUser) {
        MentorshipSession session = sessionRepository.findByRequestIdAndIsDeletedFalse(requestId)
                .orElse(null);

        if (session == null) {
            return null;
        }

        boolean isStudent = session.getStudent().getId().equals(currentUser.getId());
        boolean isMentor = session.getMentor().getUser().getId().equals(currentUser.getId());
        boolean isAdmin = currentUser.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ADMIN"));

        if (!isStudent && !isMentor && !isAdmin) {
            throw new ApiException("Unauthorized access to session details", HttpStatus.FORBIDDEN);
        }

        return mapToSessionResponse(session);
    }

    @Override
    @Transactional(readOnly = true)
    public MentorshipSessionResponse getSessionById(UUID sessionId, CustomUserDetails currentUser) {
        MentorshipSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ApiException("Mentorship session not found", HttpStatus.NOT_FOUND));

        if (session.isDeleted()) {
            throw new ApiException("Mentorship session not found", HttpStatus.NOT_FOUND);
        }

        boolean isStudent = session.getStudent() != null && session.getStudent().getId().equals(currentUser.getId());
        boolean isMentor = session.getMentor() != null && session.getMentor().getUser() != null &&
                session.getMentor().getUser().getId().equals(currentUser.getId());
        boolean isAdmin = currentUser.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ADMIN"));

        if (!isStudent && !isMentor && !isAdmin) {
            throw new ApiException("You are not authorized to view or join this mentorship session", HttpStatus.FORBIDDEN);
        }

        return mapToSessionResponse(session);
    }

    private MentorAvailabilitySlotDto mapToSlotDto(MentorAvailabilitySlot slot) {
        return MentorAvailabilitySlotDto.builder()
                .id(slot.getId())
                .mentorId(slot.getMentor().getId())
                .startTime(slot.getStartTime())
                .endTime(slot.getEndTime())
                .isBooked(slot.isBooked())
                .createdAt(slot.getCreatedAt())
                .build();
    }

    private MentorshipSessionResponse mapToSessionResponse(MentorshipSession s) {
        String studentName = s.getStudent() != null ?
                s.getStudent().getFirstName() + " " + s.getStudent().getLastName() : "Student";
        String studentEmail = s.getStudent() != null ? s.getStudent().getEmail() : "";
        String mentorName = s.getMentor() != null && s.getMentor().getUser() != null ?
                s.getMentor().getUser().getFirstName() + " " + s.getMentor().getUser().getLastName() : "Alumni Mentor";

        return MentorshipSessionResponse.builder()
                .id(s.getId())
                .requestId(s.getRequest() != null ? s.getRequest().getId() : null)
                .slotId(s.getSlot() != null ? s.getSlot().getId() : null)
                .ideaId(s.getRequest() != null && s.getRequest().getIdea() != null ? s.getRequest().getIdea().getId() : null)
                .ideaTitle(s.getRequest() != null && s.getRequest().getIdea() != null ? s.getRequest().getIdea().getTitle() : null)
                .ideaCategory(s.getRequest() != null && s.getRequest().getIdea() != null && s.getRequest().getIdea().getCategory() != null ?
                        s.getRequest().getIdea().getCategory().getName() : "")
                .studentId(s.getStudent() != null ? s.getStudent().getId() : null)
                .studentName(studentName)
                .studentEmail(studentEmail)
                .mentorId(s.getMentor() != null ? s.getMentor().getId() : null)
                .mentorName(mentorName)
                .mentorHeadline(s.getMentor() != null ? s.getMentor().getHeadline() : null)
                .mentorCompany(s.getMentor() != null ? s.getMentor().getCompany() : null)
                .startTime(s.getStartTime())
                .endTime(s.getEndTime())
                .status(s.getStatus())
                .meetingLink(s.getMeetingLink())
                .cancellationReason(s.getCancellationReason())
                .createdAt(s.getCreatedAt())
                .build();
    }
}
