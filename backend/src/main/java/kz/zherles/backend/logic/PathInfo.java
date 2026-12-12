package kz.zherles.backend.logic;

import java.util.List;

/**
 * Профессия — только те поля из paths.json, которые нужны для подбора.
 *
 * @param id         например "electrician"
 * @param order      порядок по умолчанию: меньше — выше
 * @param tags       занятия, которые ведут к профессии (fix, build, ...)
 * @param workStyles где работают (people, tech, ...)
 * @param levels     после какого класса можно учиться (after9, after11)
 */
public record PathInfo(String id, int order, List<String> tags, List<String> workStyles, List<String> levels) {
}
