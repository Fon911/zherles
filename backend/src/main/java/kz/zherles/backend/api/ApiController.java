package kz.zherles.backend.api;

import java.time.Clock;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import kz.zherles.backend.data.AdultJson;
import kz.zherles.backend.data.ConfigJson;
import kz.zherles.backend.data.DataStore;
import kz.zherles.backend.data.PathJson;
import kz.zherles.backend.logic.Answers;
import kz.zherles.backend.logic.ContactFilter;
import kz.zherles.backend.logic.GroupStatus;
import kz.zherles.backend.logic.GroupStatusCalculator;
import kz.zherles.backend.logic.MeetingCodeVerifier;
import kz.zherles.backend.logic.MoneyCalculator;
import kz.zherles.backend.logic.MoneyComparison;
import kz.zherles.backend.logic.PathPicker;
import kz.zherles.backend.logic.PickedPath;
import kz.zherles.backend.logic.SanitizeResult;

/**
 * REST-обёртка над пятью функциями. Сам контроллер ничего не считает:
 * берёт данные из DataStore, вызывает функцию из logic и отдаёт ответ как JSON.
 * Ничего не сохраняет и не пишет в лог — личных данных у нас нет и не должно быть.
 */
@RestController
@RequestMapping("/api")
public class ApiController {

    private final DataStore data;
    private final PathPicker pathPicker;
    private final MoneyCalculator money;
    private final ContactFilter contactFilter;
    private final GroupStatusCalculator groups;
    private final MeetingCodeVerifier codes;
    private final Clock clock;

    // Spring сам передаёт сюда все нужные объекты (внедрение зависимостей через конструктор)
    public ApiController(DataStore data, PathPicker pathPicker, MoneyCalculator money, ContactFilter contactFilter,
                         GroupStatusCalculator groups, MeetingCodeVerifier codes, Clock clock) {
        this.data = data;
        this.pathPicker = pathPicker;
        this.money = money;
        this.contactFilter = contactFilter;
        this.groups = groups;
        this.codes = codes;
        this.clock = clock;
    }

    /** F1 (#8). POST /api/pick-paths  {"likes":["code"],"where":"computer","when":"after11"} */
    @PostMapping("/pick-paths")
    public List<PickedPath> pickPaths(@RequestBody(required = false) Answers answers) {
        return pathPicker.pickPaths(answers, data.pathInfos(), data.pathsWithAdults());
    }

    /** F2 (#9). GET /api/money/electrician?shared=true */
    @GetMapping("/money/{pathId}")
    public MoneyComparison compareMoney(@PathVariable String pathId,
                                        @RequestParam(defaultValue = "false") boolean shared) {
        PathJson path = data.path(pathId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Нет такого пути: " + pathId));
        return money.compareMoney(path.salary(), data.cities(), data.config().tripsPerMonth(), shared);
    }

    /** F3 (#10). POST /api/sanitize  {"text":"..."} */
    @PostMapping("/sanitize")
    public SanitizeResult sanitize(@RequestBody Map<String, String> body) {
        return contactFilter.sanitize(body.get("text"));
    }

    /** F5 (#18). GET /api/group-status?slotId=demo-a1-s1&signedUp=3&teacherConfirmed=false */
    @GetMapping("/group-status")
    public GroupStatus groupStatus(@RequestParam String slotId, @RequestParam int signedUp,
                                   @RequestParam(defaultValue = "false") boolean teacherConfirmed) {
        AdultJson.Slot slot = data.slot(slotId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Нет такого слота: " + slotId));
        ConfigJson c = data.config();
        return groups.groupStatus(signedUp, teacherConfirmed, slot.start(), OffsetDateTime.now(clock),
                c.minGroup(), c.maxGroup(), c.decideBeforeHours());
    }

    /** F6 (#19). POST /api/verify-code  {"slotId":"demo-a1-s1","code":"123456"} */
    @PostMapping("/verify-code")
    public Map<String, MeetingCodeVerifier.Result> verifyCode(@RequestBody Map<String, String> body) {
        var result = codes.verifyMeetingCode(body.get("code"), body.get("slotId"), data.codes(), OffsetDateTime.now(clock));
        return Map.of("result", result);
    }
}
