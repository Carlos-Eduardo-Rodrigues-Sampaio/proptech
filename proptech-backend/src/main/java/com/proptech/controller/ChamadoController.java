package com.proptech.controller;

import com.proptech.dto.ChamadoDTOs;
import com.proptech.entity.Usuario;
import com.proptech.service.ChamadoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chamados")
@RequiredArgsConstructor
@Tag(name = "Chamados", description = "Abertura e gestão de chamados de manutenção")
@SecurityRequirement(name = "bearerAuth")
public class ChamadoController {

    private final ChamadoService chamadoService;

    @GetMapping
    @Operation(summary = "Listar chamados com filtros opcionais")
    public ResponseEntity<List<ChamadoDTOs.ChamadoResponse>> listar(
            @RequestParam(required = false) Long moradorId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long condominioId,
            @AuthenticationPrincipal Usuario usuario) {

        // Morador só vê os próprios chamados
        Long filtroMorador = moradorId;
        if (usuario.getRole().name().equals("MORADOR")) {
            filtroMorador = usuario.getId();
        }

        return ResponseEntity.ok(chamadoService.listar(filtroMorador, status, condominioId));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar chamado por ID")
    public ResponseEntity<ChamadoDTOs.ChamadoResponse> buscar(@PathVariable Long id) {
        return ResponseEntity.ok(chamadoService.buscarPorId(id));
    }

    @PostMapping
    @Operation(summary = "Abrir novo chamado")
    public ResponseEntity<ChamadoDTOs.ChamadoResponse> criar(
            @Valid @RequestBody ChamadoDTOs.CreateChamadoRequest request,
            @AuthenticationPrincipal Usuario usuario) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(chamadoService.criar(usuario.getId(), request));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Atualizar status do chamado")
    public ResponseEntity<ChamadoDTOs.ChamadoResponse> atualizarStatus(
            @PathVariable Long id,
            @Valid @RequestBody ChamadoDTOs.AtualizarStatusRequest request,
            @AuthenticationPrincipal Usuario usuario) {
        return ResponseEntity.ok(chamadoService.atualizarStatus(id, request, usuario));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Excluir chamado")
    public ResponseEntity<Void> deletar(
            @PathVariable Long id,
            @AuthenticationPrincipal Usuario usuario) {
        chamadoService.deletar(id, usuario);
        return ResponseEntity.noContent().build();
    }
}
