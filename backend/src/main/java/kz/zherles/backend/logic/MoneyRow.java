package kz.zherles.backend.logic;

/**
 * Одна строка таблицы «Деньги на старте».
 *
 * @param city   код города: krg, ast, ala
 * @param salary зарплата или null, если данных нет или они битые
 * @param rent   аренда в месяц (при shared — половина)
 * @param fare   проезд в месяц: цена × поездок
 * @param left   сколько остаётся или null, если зарплаты нет. Не 0: «нет данных» ≠ «ноль»
 */
public record MoneyRow(String city, Salary salary, double rent, long fare, Range left) {

    /** Диапазон «от и до». double — потому что половина аренды может быть с 0,5. */
    public record Range(double min, double max) {
        double middle() {
            return (min + max) / 2;
        }
    }
}
