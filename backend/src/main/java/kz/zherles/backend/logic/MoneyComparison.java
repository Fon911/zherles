package kz.zherles.backend.logic;

import java.util.List;

/**
 * Результат compareMoney.
 *
 * @param rows строки в порядке krg, ast, ala
 * @param best город, где остаётся больше (по середине вилки), или null, если сравнивать не с кем
 */
public record MoneyComparison(List<MoneyRow> rows, String best) {
}
