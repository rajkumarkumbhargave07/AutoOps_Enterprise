package com.example.AutoOps.user;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.Optional;
import org.junit.jupiter.api.Test;

class UserServiceTest {

    @Test
    void updateUserShouldApplyProfileFields() {
        UserRepository userRepository = mock(UserRepository.class);
        UserService userService = new UserService(userRepository);

        User existing = new User();
        existing.setUsername("existing-user");
        existing.setPassword("old-password");
        existing.setRole("USER");

        User updates = new User();
        updates.setUsername("updated-user");
        updates.setPassword("new-password");
        updates.setRole("ADMIN");
        updates.setFirstName("Asha");
        updates.setLastName("Patel");
        updates.setEmail("asha@example.com");
        updates.setMembership("PREMIUM");
        updates.setTimezone("Europe/London");

        when(userRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Optional<User> updated = userService.updateUser(1L, updates);

        assertTrue(updated.isPresent());
        assertEquals("Asha", updated.get().getFirstName());
        assertEquals("Patel", updated.get().getLastName());
        assertEquals("asha@example.com", updated.get().getEmail());
        assertEquals("PREMIUM", updated.get().getMembership());
        assertEquals("Europe/London", updated.get().getTimezone());
    }
}
