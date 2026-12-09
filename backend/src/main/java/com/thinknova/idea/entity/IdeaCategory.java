package com.thinknova.idea.entity;

import com.thinknova.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.SQLRestriction;

/**
 * Entity representing startup category tags like SaaS, FinTech, EdTech.
 */
@Entity
@Table(name = "idea_categories")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@SQLRestriction("is_deleted = false")
public class IdeaCategory extends BaseEntity {

    @Column(name = "name", unique = true, nullable = false, length = 100)
    private String name;
}
