package com.proptech.controller;

import com.proptech.dto.OrdemServicoDTOs;
import com.proptech.service.OrdemServicoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ordens-servico")
@RequiredArgsConstructor
@Tag(name = "Ordens de Serviço", description = "Gestão de ordens de serviço vinculadas a chamados")
@SecurityRequirement(name = "bearerAuth")
public class OrdemServicoController {

    private final OrdemServicoService ordemServicoService;

    @GetMapping
    @Operation(summary = "Listar todas as ordens de serviço")
    public ResponseEntity<List<OrdemServicoDTOs.OrdemServicoResponse>> listar() {
        return ResponseEntity.ok(ordemServicoService.listarTodas());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar ordem de serviço por ID")
    public ResponseEntity<OrdemServicoDTOs.OrdemServicoResponse> buscar(@PathVariable Long id) {
        return ResponseEntity.ok(ordemServicoService.buscarPorId(id));
    }

    @PostMapping
    @Operation(summary = "Criar nova ordem de serviço (ADMIN)")
    public ResponseEntity<OrdemServicoDTOs.OrdemServicoResponse> criar(
            @Valid @RequestBody OrdemServicoDTOs.CreateOrdemServicoRequest request) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ordemServicoService.criar(request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualizar ordem de serviço (ADMIN)")
    public ResponseEntity<OrdemServicoDTOs.OrdemServicoResponse> atualizar(
            @PathVariable Long id,
            @RequestBody OrdemServicoDTOs.UpdateOrdemServicoRequest request) {
        return ResponseEntity.ok(ordemServicoService.atualizar(id, request));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Excluir ordem de serviço (ADMIN)")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        ordemServicoService.deletar(id);
        return ResponseEntity.noContent().build();
    }
}
