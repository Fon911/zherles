package kz.zherles.backend.api;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

/** Поднимаем приложение целиком и шлём настоящие HTTP-запросы (без сети, через MockMvc). */
@SpringBootTest
@AutoConfigureMockMvc
class ApiControllerTest {

    /** «Сейчас» = demoNow из config.json: 15.12 10:00 по Караганде. Тест не зависит от часов компьютера. */
    @TestConfiguration
    static class FixedClock {
        @Bean
        @Primary
        Clock testClock() {
            return Clock.fixed(Instant.parse("2026-12-15T05:00:00Z"), ZoneOffset.ofHours(5));
        }
    }

    @Autowired
    private MockMvc mvc;

    @Test
    void pickPaths_codeComputer_programmerFirst() throws Exception {
        mvc.perform(post("/api/pick-paths").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"likes\":[\"code\"],\"where\":\"computer\",\"when\":\"after11\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value("programmer"))
                .andExpect(jsonPath("$.length()").value(3));
    }

    @Test
    void pickPaths_emptyBody_stillThreeCards() throws Exception {
        mvc.perform(post("/api/pick-paths"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3));
    }

    @Test
    void money_electrician_karaganda() throws Exception {
        mvc.perform(get("/api/money/electrician"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rows[0].city").value("krg"))
                .andExpect(jsonPath("$.rows[0].left.min").value(94720.0))
                .andExpect(jsonPath("$.rows[2].left").doesNotExist());
    }

    @Test
    void money_unknownPath_404() throws Exception {
        mvc.perform(get("/api/money/astronaut")).andExpect(status().isNotFound());
    }

    @Test
    void sanitize_phone() throws Exception {
        mvc.perform(post("/api/sanitize").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"text\":\"мой номер +7 701 123 45 67\"}"))
                .andExpect(jsonPath("$.ok").value(false))
                .andExpect(jsonPath("$.found[0]").value("phone"));
    }

    @Test
    void groupStatus_threeWaitingTeacher() throws Exception {
        mvc.perform(get("/api/group-status").param("slotId", "demo-a1-s1").param("signedUp", "3"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.state").value("WAITING_TEACHER"));
    }

    @Test
    void verifyCode_beforeMeeting_tooEarly() throws Exception {
        // Демо-встреча 17.12, а «сейчас» 15.12 — код ещё не принимается
        mvc.perform(post("/api/verify-code").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"slotId\":\"demo-a1-s1\",\"code\":\"000000\"}"))
                .andExpect(jsonPath("$.result").value("TOO_EARLY"));
    }
}
