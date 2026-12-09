package com.thinknova.auth.mapper;

import com.thinknova.auth.dto.UserResponse;
import com.thinknova.auth.entity.User;
import com.thinknova.config.CentralMapperConfig;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

/**
 * MapStruct mapper for User and UserResponse mappings.
 * Uses global settings from CentralMapperConfig.
 */
@Mapper(config = CentralMapperConfig.class)
public interface UserMapper {

    @Mapping(target = "role", source = "role.name")
    UserResponse toResponse(User user);
}
