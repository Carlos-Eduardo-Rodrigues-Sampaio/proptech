package com.proptech.dto;

import com.proptech.entity.Usuario;
import com.proptech.enums.Role;
import jakarta.validation.constraints.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class UsuarioDTOs {

    public record CreateUsuarioRequest(
        @NotBlank(message = "Nome obrigatório") String nome,
        @NotBlank @Email(message = "Email inválido") String email,
        @NotBlank @Size(min = 6, message = "Senha deve ter no mínimo 6 caracteres") String senha,
        String cpf,
        String telefone,
        String endereco,
        LocalDate dataNascimento,
        Role role,
        Long condominioId
    ) {}

    public record UpdateUsuarioRequest(
        String nome,
        String senha,
        String cpf,
        String telefone,
        String endereco,
        LocalDate dataNascimento,
        Role role,
        Long condominioId
    ) {}

    public record UsuarioResponse(
        Long id,
        String nome,
        String email,
        String cpf,
        String telefone,
        String endereco,
        LocalDate dataNascimento,
        String role,
        Long condominioId,
        Boolean ativo,
        LocalDateTime criadoEm
    ) {
        public static UsuarioResponse from(Usuario u) {
            return new UsuarioResponse(
                u.getId(),
                u.getNome(),
                u.getEmail(),
                u.getCpf(),
                u.getTelefone(),
                u.getEndereco(),
                u.getDataNascimento(),
                u.getRole().name(),
                u.getCondominio() != null ? u.getCondominio().getId() : null,
                u.getAtivo(),
                u.getCriadoEm()
            );
        }
    }
}
