package kz.zherles.backend.logic;

import java.util.List;

/**
 * Ответы ученика на «Три вопроса».
 *
 * @param likes что нравится делать: до 2 меток из fix, build, heal, teach, code, draw
 * @param where где интереснее работать: people, tech, outdoor, computer (может быть null)
 * @param when  когда начать учиться: after9, after11, any (может быть null)
 */
public record Answers(List<String> likes, String where, String when) {

    /** Пустые ответы: ученик ничего не выбрал. */
    public static Answers empty() {
        return new Answers(List.of(), null, null);
    }
}
