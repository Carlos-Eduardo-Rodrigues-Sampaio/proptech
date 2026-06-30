package com.proptech.controller;

import com.proptech.dto.CondominioDTOs;
import com.proptech.service.CondominioService;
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
@RequestMapping("/api/condominios")
@RequiredArgsConstructor
@Tag(name = "Condomínios", description = "CRUD de condomínios")
@SecurityRequirement(name = "bearerAuth")
public class CondominioController {

    private final CondominioService condominioService;

    @GetMapping
    @Operation(summary = "Listar todos os condomínios")
    public ResponseEntity<List<CondominioDTOs.CondominioResponse>> listar() {
        return ResponseEntity.ok(condominioService.listarTodos());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar condomínio por ID")
    public ResponseEntity<CondominioDTOs.CondominioResponse> buscar(@PathVariable Long id) {
        return ResponseEntity.ok(condominioService.buscarPorId(id));
    }

    @PostMapping
    @Operation(summary = "Criar novo condomínio")
    public ResponseEntity<CondominioDTOs.CondominioResponse> criar(
            @Valid @RequestBody CondominioDTOs.CreateCondominioRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(condominioService.criar(request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualizar condomínio")
    public ResponseEntity<CondominioDTOs.CondominioResponse> atualizar(
            @PathVariable Long id,
            @RequestBody CondominioDTOs.UpdateCondominioRequest request) {
        return ResponseEntity.ok(condominioService.atualizar(id, request));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Excluir condomínio")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        condominioService.deletar(id);
        return ResponseEntity.noContent().build();
    }
}
