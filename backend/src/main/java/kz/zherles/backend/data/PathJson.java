package kz.zherles.backend.data;

import java.util.List;
import java.util.Map;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import kz.zherles.backend.logic.PathInfo;
import kz.zherles.backend.logic.Salary;

/** Профессия из src/data/paths.json — только нужные бэкенду поля, остальные пропускаем. */
@JsonIgnoreProperties(ignoreUnknown = true)
public record PathJson(String id, int order, List<String> tags, List<String> workStyles,
                       List<String> levels, Map<String, Salary> salary) {

    public PathInfo toPathInfo() {
        return new PathInfo(id, order, tags, workStyles, levels);
    }
}
