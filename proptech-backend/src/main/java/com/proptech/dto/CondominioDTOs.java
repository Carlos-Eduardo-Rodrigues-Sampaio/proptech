package com.proptech.dto;

import com.proptech.entity.Condominio;
import com.proptech.enums.StatusCondominio;
import jakarta.validation.constraints.*;

import java.time.LocalDateTime;

public class CondominioDTOs {

    public record CreateCondominioRequest(
        @NotBlank(message = "Nome obrigatório") String nome,
        @NotBlank(message = "CNPJ obrigatório") String cnpj,
        @NotBlank(message = "Endereço obrigatório") String endereco,
        StatusCondominio status
    ) {}

    public record UpdateCondominioRequest(
        String nome,
        String cnpj,
        String endereco,
        StatusCondominio status
    ) {}

    public record CondominioResponse(
        Long id,
        String nome,
        String cnpj,
        String endereco,
        String status,
        LocalDateTime criadoEm
    ) {
        public static CondominioResponse from(Condominio c) {
            return new CondominioResponse(
                c.getId(), c.getNome(), c.getCnpj(),
                c.getEndereco(), c.getStatus().name(), c.getCriadoEm()
            );
        }
    }
}
