package com.thinknova.idea.mapper;

import com.thinknova.config.CentralMapperConfig;
import com.thinknova.idea.dto.StartupIdeaResponse;
import com.thinknova.idea.entity.StartupIdea;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

/**
 * MapStruct mapper for StartupIdea and DTO conversions.
 * References CentralMapperConfig configuration.
 */
@Mapper(config = CentralMapperConfig.class)
public interface StartupIdeaMapper {

    @Mapping(target = "studentName", expression = "java(idea.getStudent().getFirstName() + \" \" + idea.getStudent().getLastName())")
    @Mapping(target = "studentId", source = "student.id")
    StartupIdeaResponse toResponse(StartupIdea idea);
}
