package kz.zherles.backend.logic;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

import org.springframework.stereotype.Service;

/**
 * F3 sanitize (Issue #10): не пропускает контакты в вопросе школьника взрослому.
 * Зачем: школьник и взрослый не обмениваются контактами — это про безопасность детей.
 */
@Service
public class ContactFilter {

    /** Вопрос взрослому — пара предложений. Длиннее не проверяем, а просим сократить. */
    static final int MAX_LENGTH = 500;

    // UNICODE_CHARACTER_CLASS: чтобы \w и \b понимали русские и казахские буквы.
    private static final int FLAGS = Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE | Pattern.UNICODE_CHARACTER_CLASS;

    // Почта: что-то@домен.зона
    private static final Pattern EMAIL = Pattern.compile("[\\w.+-]+@[\\w-]+(\\.[\\w-]+)+", FLAGS);

    // Телефон: необязательно +7 / 8, потом 3-3-2-2 цифры с пробелами, дефисами, скобками.
    // (?<!\d) и (?!\d) — до и после не должно быть цифр, иначе «2020 2021 2022» было бы похоже на номер.
    private static final Pattern PHONE = Pattern.compile(
            "(?<!\\d)(\\+?[78][\\s\\-()]*)?\\d{3}[\\s\\-()]*\\d{3}[\\s\\-]*\\d{2}[\\s\\-]*\\d{2}(?!\\d)", FLAGS);

    // ИИН: ровно 12 цифр подряд.
    private static final Pattern IIN = Pattern.compile("(?<!\\d)\\d{12}(?!\\d)");

    // Ник: @ и минимум 2 символа, перед @ не буква (иначе это почта).
    private static final Pattern NICK = Pattern.compile("(?<![\\w])@[\\w.]{2,}", FLAGS);

    // Соцсети словами.
    private static final Pattern SOCIAL = Pattern.compile(
            "\\b(инстаграм\\w*|инст[аеуы]|insta\\w*|тикток\\w*|tiktok|телеграм\\w*|телег[аеиу]|telegram|тг|tg|ватсап\\w*|вотсап\\w*|whatsapp)\\b",
            FLAGS);

    // Ссылки: http(s)://, www., t.me/, или слово.kz / .ru / .com
    private static final Pattern LINK = Pattern.compile(
            "https?://|www\\.|t\\.me/|\\b[\\w-]+\\.(kz|ru|com)\\b", FLAGS);

    /**
     * @param text вопрос школьника (null или пустой — можно, там нечего прятать)
     */
    public SanitizeResult sanitize(String text) {
        if (text == null || text.isBlank()) {
            return new SanitizeResult(true, List.of());
        }
        if (text.length() > MAX_LENGTH) {
            return new SanitizeResult(false, List.of("tooLong"));
        }

        List<String> found = new ArrayList<>();

        // Почту ищем первой и вырезаем: иначе «a.b@mail.ru» нашлось бы ещё как ник и как ссылка.
        String rest = text;
        if (EMAIL.matcher(rest).find()) {
            found.add("email");
            rest = EMAIL.matcher(rest).replaceAll(" ");
        }
        if (PHONE.matcher(rest).find()) {
            found.add("phone");
        }
        if (IIN.matcher(rest).find()) {
            found.add("iin");
        }
        if (NICK.matcher(rest).find()) {
            found.add("nick");
        }
        if (SOCIAL.matcher(rest).find()) {
            found.add("social");
        }
        if (LINK.matcher(rest).find()) {
            found.add("link");
        }
        return new SanitizeResult(found.isEmpty(), found);
    }
}
