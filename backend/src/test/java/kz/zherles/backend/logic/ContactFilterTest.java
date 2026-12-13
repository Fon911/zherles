package kz.zherles.backend.logic;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.provider.ValueSource;
class ContactFilterTest {

    private final ContactFilter filter = new ContactFilter();

    // --- 6 примеров из задания ---

    @Test
    void normalQuestionWithNumbers_ok() {
        assertEquals(new SanitizeResult(true, List.of()),
                filter.sanitize("Сколько платят новичку в 2026 году, 250000?"));
    }

    @Test
    void phone() {
        assertEquals(List.of("phone"), filter.sanitize("мой номер +7 701 123 45 67").found());
    }

    @Test
    void nickInTelegram() {
        var found = filter.sanitize("пиши в тг @nurali_2010").found();
        assertTrue(found.contains("nick"));
        assertTrue(found.contains("social"));
    }

    @Test
    void email_isOnlyEmail_notNickNotLink() {
        assertEquals(List.of("email"), filter.sanitize("a.b@mail.ru").found());
    }

    @Test
    void link() {
        assertEquals(List.of("link"), filter.sanitize("вот сайт www.example.kz").found());
    }

    @Test
    void yearsLookLikePhone_butOk() {
        assertTrue(filter.sanitize("в 2020 2021 2022 годах").ok());
    }

    // --- свои случаи ---

    @Test
    void phoneWithEightAndDashes() {
        assertEquals(List.of("phone"), filter.sanitize("звони 8-701-123-45-67").found());
    }

    @Test
    void phoneWithBrackets() {
        assertEquals(List.of("phone"), filter.sanitize("тел (701) 123 45 67").found());
    }

    @Test
    void iin() {
        assertEquals(List.of("iin"), filter.sanitize("мой ИИН 100101300123").found());
    }

    @Test
    void socialWord_ignoresCase() {
        assertEquals(List.of("social"), filter.sanitize("Напиши в Инстаграм").found());
    }

    @Test
    void wordVariability(){
        assertEquals(List.of("social"), filter.sanitize("найди меня в инсте").found());
    }

    @Test
    void tgInsideWord_notSocial() {
        // «тг» внутри другого слова не считается
        assertTrue(filter.sanitize("Тгаш — это что?").ok());
    }

    @Test
    void telegramLink() {
        assertEquals(List.of("link"), filter.sanitize("t.me/nurali").found());
    }

    @Test
    void tooLong() {
        assertEquals(new SanitizeResult(false, List.of("tooLong")), filter.sanitize("а".repeat(501)));
    }

    @Test
    void nullAndBlank_ok() {
        assertTrue(filter.sanitize(null).ok());
        assertTrue(filter.sanitize("   ").ok());
    }

    @Test
    void kazakhQuestion_ok() {
        assertTrue(filter.sanitize("Жаңа маман қанша табыс табады?").ok());
    }

    // --- «Грязные» фразы Кости: фраза → что должно найтись ---
    // Ислам: когда Костя пришлёт свои 15+ фраз, добавляй их сюда строками "фраза, вид".
    @ParameterizedTest
    @CsvSource(delimiter = '|', value = {
            "Позвоните мне: +7 000 000-00-00              | phone",
            "Мой телефон: 8 000 000-00-00                 | phone",
            "Связаться можно по +7 (000) 000-00-00        | phone",
            "Моя почта: test@example.com                  | email",
            "Напишите на student@example.org              | email",
            "Контакт: zherles.test@example.net            | email",
            "Мой ник: @example_user                       | nick",
            "Ищи меня как @test_student_01                | nick",
            "Никнейм — @zherles_demo                      | nick",
            "Моя страница: https://example.com/profile    | link",
            "Подробности: http://example.org              | link",
            "Запись здесь: https://example.net/join       | link",
    })
    void kostyaPhrases(String text, String expectedKind) {
        var result = filter.sanitize(text);
        assertFalse(result.ok());
        assertEquals(List.of(expectedKind), result.found());
    }

    // Фразы Кости, где ничего не должно найтись
    @ParameterizedTest
    @ValueSource(strings = {
            "Мне интересна профессия врача",
            "Встреча о работе была полезна",
            "Хочу узнать больше о профессии программиста",
    })
    void kostyaCleanPhrases(String text) {
        assertTrue(filter.sanitize(text).ok());
    }
}
