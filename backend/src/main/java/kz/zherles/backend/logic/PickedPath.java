package kz.zherles.backend.logic;

import java.util.List;

/**
 * Одна подобранная профессия и причины «почему тебе».
 * Причины — коды, а не текст: текст на казахском или русском подставляет экран.
 * Коды: "like:fix", "where:tech", "when:after9", "adult", "default".
 */
public record PickedPath(String id, List<String> why) {
}
