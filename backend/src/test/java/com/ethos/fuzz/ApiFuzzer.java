package com.ethos.fuzz;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.code_intelligence.jazzer.api.FuzzedDataProvider;
import com.code_intelligence.jazzer.junit.FuzzTest;
import com.ethos.exception.ConflictException;
import com.ethos.exception.DuplicateTagException;
import com.ethos.service.UserService;
import com.ethos.store.UserStore;

public class ApiFuzzer {

    private static final UserService SERVICE;

    static {
        UserStore mockStore = mock(UserStore.class);
        when(mockStore.insert(any())).thenThrow(new DuplicateTagException());
        SERVICE = new UserService(mockStore);
    }

    // Fuzz the tag-prefix generation logic in UserService with arbitrary display names.
    // Exercises the trim/split/replaceAll/substring chain with Unicode, nulls, and
    // pathological whitespace strings.
    // maxDuration only applies when JAZZER_FUZZ is set (nightly CI); otherwise this runs as a
    // quick regression test over saved corpus/crash inputs. It can only be set here, not via a flag.
    @FuzzTest(maxDuration = "1h")
    void fuzzTagPrefixGeneration(FuzzedDataProvider data) {
        String displayName = data.consumeRemainingAsString();
        try {
            SERVICE.registerUser("supertokens-id", "test@example.com", displayName);
        } catch (ConflictException ignored) {
        }
    }
}
