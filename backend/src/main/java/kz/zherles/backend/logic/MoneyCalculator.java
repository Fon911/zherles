package kz.zherles.backend.logic;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

/**
 * F2 compareMoney (Issue #9): сколько остаётся у новичка после аренды и проезда.
 *
 * Договор с таблицей Феди (src/logic/moneyStub.js):
 * зарплата − аренда − проезд, по каждому городу; «нет данных» — null, а не 0;
 * числа точные, округляет только таблица; налоги не вычитаем.
 */
@Service
public class MoneyCalculator {

    static final List<String> CITY_ORDER = List.of("krg", "ast", "ala");

    /**
     * @param salaries      зарплата по городам; города может не быть или значение null
     * @param cities        аренда и проезд по городам
     * @param tripsPerMonth поездок в месяц (config.json, сейчас 44)
     * @param shared        true — живёт вдвоём, аренда делится пополам
     */
    public MoneyComparison compareMoney(Map<String, Salary> salaries, Map<String, CityCosts> cities,
                                        int tripsPerMonth, boolean shared) {
        Map<String, Salary> s = (salaries == null) ? Map.of() : salaries;
        List<MoneyRow> rows = new ArrayList<>();

        for (String city : CITY_ORDER) {
            CityCosts costs = cities.get(city);
            if (costs == null) {
                continue; // города нет в cities.json — строку не показываем
            }
            Salary salary = validSalary(s.get(city));
            double rent = shared ? costs.rent1room() / 2.0 : costs.rent1room();
            long fare = costs.fareCashless() * tripsPerMonth;

            MoneyRow.Range left = null;
            if (salary != null) {
                left = new MoneyRow.Range(salary.min() - rent - fare, salary.max() - rent - fare);
            }
            rows.add(new MoneyRow(city, salary, rent, fare, left));
        }
        return new MoneyComparison(rows, best(rows));
    }

    /** Зарплата годится, если она есть, не отрицательная и «от» не больше «до». Иначе — «нет данных». */
    static Salary validSalary(Salary salary) {
        if (salary != null && salary.min() >= 0 && salary.min() <= salary.max()){
            return salary;
        }
        return null;
    }

    /** Город с самой большой серединой «остаётся». Сравниваем, только если городов с данными хотя бы два. */
    static String best(List<MoneyRow> rows) {
        List<MoneyRow> withData = rows.stream().filter(r -> r.left() != null).toList();
        if (withData.size() < 2) {
            return null;
        }
        MoneyRow best = withData.get(0);
        for (MoneyRow row : withData) {
            if (row.left().middle() > best.left().middle()) {
                best = row; // строго больше: при равенстве остаётся город, который раньше в списке
            }
        }
        return best.city();
    }
}
