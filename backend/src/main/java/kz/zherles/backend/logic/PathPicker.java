package kz.zherles.backend.logic;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;

/**
 * Подбор до 3 профессий по ответам ученика.
 *
 * Функция чистая: всё получает параметрами, ничего не читает сама.
 * Поэтому её легко проверять тестами.
 */
@Service
public class PathPicker {

    // Сколько баллов за каждое совпадение. Меняем здесь — меняется весь подбор.
    static final int LIKE_POINTS = 3;
    static final int WHERE_POINTS = 2;
    static final int WHEN_POINTS = 1;
    static final int ADULT_POINTS = 1;

    static final int MAX_LIKES = 2;
    static final int MAX_RESULTS = 3;

    static final Set<String> KNOWN_LIKES = Set.of("fix", "build", "heal", "teach", "code", "draw");

    /**
     * @param answers         ответы ученика (null = ничего не выбрал)
     * @param paths           все профессии
     * @param pathsWithAdults id профессий, где есть активный взрослый со свободным слотом
     * @return до 3 профессий, лучшие сверху; пустой список только если профессий нет вообще
     */
    public List<PickedPath> pickPaths(Answers answers, List<PathInfo> paths, Set<String> pathsWithAdults) {
        if (paths == null || paths.isEmpty()) {
            return List.of();
        }
        Answers a = (answers == null) ? Answers.empty() : answers;
        Set<String> adults = (pathsWithAdults == null) ? Set.of() : pathsWithAdults;
        List<String> likes = cleanLikes(a.likes());

        List<Scored> scored = new ArrayList<>();
        for (PathInfo path : paths) {
            scored.add(score(path, likes, a.where(), a.when(), adults));
        }

        // Больше баллов — выше. При равенстве — меньший order.
        scored.sort(Comparator.comparingInt(Scored::points).reversed()
                .thenComparingInt(s -> s.path().order()));

        List<PickedPath> result = new ArrayList<>();
        for (Scored s : scored.subList(0, Math.min(MAX_RESULTS, scored.size()))) {
            List<String> why = s.why().isEmpty() ? List.of("default") : s.why();
            result.add(new PickedPath(s.path().id(), why));
        }
        return result;
    }

    /** Убирает неизвестные метки и повторы, оставляет первые 2. */
    static List<String> cleanLikes(List<String> likes) {
        if (likes == null) {
            return List.of();
        }
        Set<String> clean = new LinkedHashSet<>(); // сохраняет порядок и убирает повторы
        for (String like : likes) {
            if (like != null && KNOWN_LIKES.contains(like)) {
                clean.add(like);
            }
            if (clean.size() == MAX_LIKES) {
                break;
            }
        }
        return List.copyOf(clean);
    }

    private Scored score(PathInfo path, List<String> likes, String where, String when, Set<String> adults) {
        int points = 0;
        List<String> why = new ArrayList<>();

        for (String like : likes) {
            if (contains(path.tags(), like)) {
                points += LIKE_POINTS;
                why.add("like:" + like);
            }
        }
        if (where != null && contains(path.workStyles(), where)) {
            points += WHERE_POINTS;
            why.add("where:" + where);
        }
        // "any" (пока не знаю) баллов не даёт: подходит всем одинаково.
        if (when != null && !"any".equals(when) && contains(path.levels(), when)) {
            points += WHEN_POINTS;
            why.add("when:" + when);
        }
        if (adults.contains(path.id())) {
            points += ADULT_POINTS;
            why.add("adult");
        }
        return new Scored(path, points, why);
    }

    private static boolean contains(List<String> list, String value) {
        return list != null && list.contains(value);
    }

    private record Scored(PathInfo path, int points, List<String> why) {
    }
}
