package com.proptech.service;

import com.proptech.dto.ChamadoDTOs;
import com.proptech.entity.Chamado;
import com.proptech.entity.Condominio;
import com.proptech.entity.Usuario;
import com.proptech.enums.Prioridade;
import com.proptech.enums.Role;
import com.proptech.enums.StatusChamado;
import com.proptech.exception.BusinessException;
import com.proptech.exception.ResourceNotFoundException;
import com.proptech.repository.ChamadoRepository;
import com.proptech.repository.CondominioRepository;
import com.proptech.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ChamadoService {

    private final ChamadoRepository chamadoRepository;
    private final UsuarioRepository usuarioRepository;
    private final CondominioRepository condominioRepository;

    @Transactional(readOnly = true)
    public List<ChamadoDTOs.ChamadoResponse> listar(Long moradorId, String status, Long condominioId) {
        StatusChamado statusEnum = null;
        if (status != null && !status.isBlank()) {
            try { statusEnum = StatusChamado.valueOf(status.toUpperCase()); }
            catch (IllegalArgumentException ignored) {}
        }
        return chamadoRepository
            .findWithFilters(moradorId, statusEnum, condominioId)
            .stream().map(ChamadoDTOs.ChamadoResponse::from).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ChamadoDTOs.ChamadoResponse buscarPorId(Long id) {
        return ChamadoDTOs.ChamadoResponse.from(getById(id));
    }

    @Transactional
    public ChamadoDTOs.ChamadoResponse criar(Long moradorId, ChamadoDTOs.CreateChamadoRequest request) {
        Usuario morador = usuarioRepository.findById(moradorId)
            .orElseThrow(() -> new ResourceNotFoundException("Usuário", moradorId));

        Long condId = request.condominioId() != null
            ? request.condominioId()
            : (morador.getCondominio() != null ? morador.getCondominio().getId() : null);

        if (condId == null) throw new BusinessException("Condomínio não associado ao morador.");

        Condominio condominio = condominioRepository.findById(condId)
            .orElseThrow(() -> new ResourceNotFoundException("Condomínio", condId));

        Chamado chamado = Chamado.builder()
            .titulo(request.titulo())
            .descricao(request.descricao())
            .tipo(request.tipo())
            .prioridade(request.prioridade() != null ? request.prioridade() : Prioridade.MEDIA)
            .status(StatusChamado.ABERTO)
            .morador(morador)
            .condominio(condominio)
            .build();

        chamado.adicionarHistorico(StatusChamado.ABERTO, "Chamado aberto pelo morador.");
        return ChamadoDTOs.ChamadoResponse.from(chamadoRepository.save(chamado));
    }

    @Transactional
    public ChamadoDTOs.ChamadoResponse atualizarStatus(Long id, ChamadoDTOs.AtualizarStatusRequest request, Usuario solicitante) {
        Chamado chamado = getById(id);

        // Moradores só podem cancelar seus próprios chamados abertos
        if (solicitante.getRole() == Role.MORADOR) {
            if (!chamado.getMorador().getId().equals(solicitante.getId())) {
                throw new BusinessException("Você não tem permissão para alterar este chamado.");
            }
            if (request.status() != StatusChamado.CANCELADO) {
                throw new BusinessException("Moradores só podem cancelar chamados.");
            }
            if (chamado.getStatus() != StatusChamado.ABERTO) {
                throw new BusinessException("Só é possível cancelar chamados em aberto.");
            }
        }

        String obs = (request.obs() != null && !request.obs().isBlank())
            ? request.obs()
            : "Status atualizado para " + request.status().name() + ".";

        chamado.adicionarHistorico(request.status(), obs);
        return ChamadoDTOs.ChamadoResponse.from(chamadoRepository.save(chamado));
    }

    @Transactional
    public void deletar(Long id, Usuario solicitante) {
        Chamado chamado = getById(id);
        if (solicitante.getRole() == Role.MORADOR &&
            !chamado.getMorador().getId().equals(solicitante.getId())) {
            throw new BusinessException("Você não tem permissão para excluir este chamado.");
        }
        chamadoRepository.delete(chamado);
    }

    private Chamado getById(Long id) {
        return chamadoRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Chamado", id));
    }
}
