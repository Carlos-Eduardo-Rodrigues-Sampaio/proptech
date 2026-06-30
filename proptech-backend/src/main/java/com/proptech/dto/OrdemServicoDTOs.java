package com.proptech.dto;

import com.proptech.entity.OrdemServico;
import com.proptech.enums.StatusOrdemServico;
import jakarta.validation.constraints.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class OrdemServicoDTOs {

    public record CreateOrdemServicoRequest(
        @NotNull(message = "Chamado obrigatório") Long chamadoId,
        @NotBlank(message = "Descrição obrigatória") String descricao,
        @NotBlank(message = "Responsável obrigatório") String responsavel,
        @NotNull(message = "Previsão de conclusão obrigatória") LocalDate previsaoConclusao
    ) {}

    public record UpdateOrdemServicoRequest(
        String descricao,
        String responsavel,
        StatusOrdemServico status,
        LocalDate previsaoConclusao
    ) {}

    public record OrdemServicoResponse(
        Long id,
        Long chamadoId,
        String chamadoTitulo,
        String descricao,
        String responsavel,
        String status,
        LocalDate previsaoConclusao,
        LocalDateTime criadoEm
    ) {
        public static OrdemServicoResponse from(OrdemServico o) {
            return new OrdemServicoResponse(
                o.getId(),
                o.getChamado().getId(),
                o.getChamado().getTitulo(),
                o.getDescricao(),
                o.getResponsavel(),
                o.getStatus().name(),
                o.getPrevisaoConclusao(),
                o.getCriadoEm()
            );
        }
    }
}
