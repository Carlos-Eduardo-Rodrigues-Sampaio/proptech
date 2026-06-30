package com.proptech.dto;

import com.proptech.entity.Chamado;
import com.proptech.entity.HistoricoChamado;
import com.proptech.enums.Prioridade;
import com.proptech.enums.StatusChamado;
import com.proptech.enums.TipoChamado;
import jakarta.validation.constraints.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

public class ChamadoDTOs {

    public record CreateChamadoRequest(
        @NotBlank(message = "Título obrigatório") String titulo,
        @NotBlank(message = "Descrição obrigatória") String descricao,
        @NotNull(message = "Tipo obrigatório") TipoChamado tipo,
        Prioridade prioridade,
        Long condominioId
    ) {}

    public record AtualizarStatusRequest(
        @NotNull(message = "Status obrigatório") StatusChamado status,
        String obs
    ) {}

    public record HistoricoResponse(
        Long id,
        String status,
        String obs,
        LocalDateTime data
    ) {
        public static HistoricoResponse from(HistoricoChamado h) {
            return new HistoricoResponse(h.getId(), h.getStatus().name(), h.getObs(), h.getData());
        }
    }

    public record ChamadoResponse(
        Long id,
        String titulo,
        String descricao,
        String tipo,
        String status,
        String prioridade,
        Long moradorId,
        String moradorNome,
        Long condominioId,
        Long ordemServicoId,
        List<HistoricoResponse> historico,
        LocalDateTime criadoEm,
        LocalDateTime atualizadoEm
    ) {
        public static ChamadoResponse from(Chamado c) {
            return new ChamadoResponse(
                c.getId(),
                c.getTitulo(),
                c.getDescricao(),
                c.getTipo().name(),
                c.getStatus().name(),
                c.getPrioridade().name(),
                c.getMorador().getId(),
                c.getMorador().getNome(),
                c.getCondominio().getId(),
                c.getOrdemServico() != null ? c.getOrdemServico().getId() : null,
                c.getHistorico().stream().map(HistoricoResponse::from).collect(Collectors.toList()),
                c.getCriadoEm(),
                c.getAtualizadoEm()
            );
        }
    }
}
