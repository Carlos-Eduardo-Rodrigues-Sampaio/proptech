package com.proptech.dto;

import com.proptech.enums.*;
import jakarta.validation.constraints.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

// ═══════════════════════════════════════════════════════════════
//  AUTH DTOs
// ═══════════════════════════════════════════════════════════════

public class AuthDTOs {

    public record LoginRequest(
        @NotBlank(message = "Email obrigatório")
        @Email(message = "Email inválido")
        String email,

        @NotBlank(message = "Senha obrigatória")
        String senha
    ) {}

    public record RegisterRequest(
        @NotBlank(message = "Nome obrigatório")
        String nome,

        @NotBlank(message = "Email obrigatório")
        @Email(message = "Email inválido")
        String email,

        @NotBlank(message = "Senha obrigatória")
        @Size(min = 6, message = "Senha deve ter no mínimo 6 caracteres")
        String senha,

        String cpf,
        String telefone,
        String endereco,
        LocalDate dataNascimento
    ) {}

    public record AuthResponse(
        String token,
        UsuarioDTOs.UsuarioResponse usuario
    ) {}
}
