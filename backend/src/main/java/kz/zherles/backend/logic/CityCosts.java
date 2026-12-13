package kz.zherles.backend.logic;

/**
 * Расходы в городе (из cities.json).
 *
 * @param rent1room    аренда 1-комнатной квартиры в месяц, тенге
 * @param fareCashless цена одной поездки по карте, тенге
 */
public record CityCosts(long rent1room, long fareCashless) {
}
