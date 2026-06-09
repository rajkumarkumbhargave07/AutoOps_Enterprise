package com.example.AutoOps.user;

import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public User createUser(User user) {
        return userRepository.save(user);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }

    public Optional<User> getUserByUsername(String username) {
        return userRepository.findByUsername(username);
    }

    public Optional<User> updateUser(Long id, User userUpdates) {
        return userRepository.findById(id).map(existing -> {
            if (userUpdates.getUsername() != null) {
                existing.setUsername(userUpdates.getUsername());
            }
            if (userUpdates.getPassword() != null) {
                existing.setPassword(userUpdates.getPassword());
            }
            if (userUpdates.getRole() != null) {
                existing.setRole(userUpdates.getRole());
            }
            if (userUpdates.getFirstName() != null) {
                existing.setFirstName(userUpdates.getFirstName());
            }
            if (userUpdates.getLastName() != null) {
                existing.setLastName(userUpdates.getLastName());
            }
            if (userUpdates.getEmail() != null) {
                existing.setEmail(userUpdates.getEmail());
            }
            if (userUpdates.getMembership() != null) {
                existing.setMembership(userUpdates.getMembership());
            }
            if (userUpdates.getTimezone() != null) {
                existing.setTimezone(userUpdates.getTimezone());
            }
            return userRepository.save(existing);
        });
    }

    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }
}

