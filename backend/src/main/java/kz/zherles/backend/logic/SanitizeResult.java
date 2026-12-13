package kz.zherles.backend.logic;

import java.util.List;

/**
 * Результат sanitize.
 *
 * @param ok    true — текст можно отправить взрослому
 * @param found что нашлось: phone, iin, email, nick, social, link, tooLong (пусто, если ok)
 */
public record SanitizeResult(boolean ok, List<String> found) {
}
