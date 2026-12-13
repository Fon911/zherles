package kz.zherles.backend.data;

import java.time.OffsetDateTime;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/** Взрослый из src/data/adults.json. Имён и контактов там нет — и мы их не читаем. */
@JsonIgnoreProperties(ignoreUnknown = true)
public record AdultJson(String id, boolean active, String pathId, List<Slot> slots) {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Slot(String id, String school, OffsetDateTime start) {
    }
}
