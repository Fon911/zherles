package kz.zherles.backend.data;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/** Настройки из src/data/config.json, нужные логике. */
@JsonIgnoreProperties(ignoreUnknown = true)
public record ConfigJson(int minGroup, int maxGroup, int codeValidDays, int decideBeforeHours, int tripsPerMonth) {
}
