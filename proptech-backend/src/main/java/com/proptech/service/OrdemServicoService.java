package com.proptech.service;

import com.proptech.dto.OrdemServicoDTOs;
import com.proptech.entity.Chamado;
import com.proptech.entity.OrdemServico;
import com.proptech.enums.StatusChamado;
import com.proptech.enums.StatusOrdemServico;
import com.proptech.exception.BusinessException;
import com.proptech.exception.ResourceNotFoundException;
import com.proptech.repository.ChamadoRepository;
import com.proptech.repository.OrdemServicoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrdemServicoService {

    private final OrdemServicoRepository ordemServicoRepository;
    private final ChamadoRepository chamadoRepository;

    @Transactional(readOnly = true)
    public List<OrdemServicoDTOs.OrdemServicoResponse> listarTodas() {
        return ordemServicoRepository.findAllByOrderByCriadoEmDesc()
            .stream().map(OrdemServicoDTOs.OrdemServicoResponse::from).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public OrdemServicoDTOs.OrdemServicoResponse buscarPorId(Long id) {
        return OrdemServicoDTOs.OrdemServicoResponse.from(getById(id));
    }

    @Transactional
    public OrdemServicoDTOs.OrdemServicoResponse criar(OrdemServicoDTOs.CreateOrdemServicoRequest request) {
        Chamado chamado = chamadoRepository.findById(request.chamadoId())
            .orElseThrow(() -> new ResourceNotFoundException("Chamado", request.chamadoId()));

        if (ordemServicoRepository.existsByChamadoId(request.chamadoId())) {
            throw new BusinessException("Já existe uma Ordem de Serviço para este chamado.");
        }

        OrdemServico os = OrdemServico.builder()
            .chamado(chamado)
            .descricao(request.descricao())
            .responsavel(request.responsavel())
            .previsaoConclusao(request.previsaoConclusao())
            .status(StatusOrdemServico.PENDENTE)
            .build();

        ordemServicoRepository.save(os);

        // Atualiza status do chamado automaticamente
        chamado.adicionarHistorico(StatusChamado.EM_ANDAMENTO, "Ordem de serviço criada.");
        chamadoRepository.save(chamado);

        return OrdemServicoDTOs.OrdemServicoResponse.from(os);
    }

    @Transactional
    public OrdemServicoDTOs.OrdemServicoResponse atualizar(Long id, OrdemServicoDTOs.UpdateOrdemServicoRequest request) {
        OrdemServico os = getById(id);

        if (request.descricao() != null)       os.setDescricao(request.descricao());
        if (request.responsavel() != null)     os.setResponsavel(request.responsavel());
        if (request.previsaoConclusao() != null) os.setPrevisaoConclusao(request.previsaoConclusao());

        if (request.status() != null) {
            os.setStatus(request.status());
            // Quando OS concluída, atualiza chamado também
            if (request.status() == StatusOrdemServico.CONCLUIDA) {
                Chamado chamado = os.getChamado();
                chamado.adicionarHistorico(StatusChamado.CONCLUIDO, "Ordem de serviço concluída.");
                chamadoRepository.save(chamado);
            }
        }

        return OrdemServicoDTOs.OrdemServicoResponse.from(ordemServicoRepository.save(os));
    }

    @Transactional
    public void deletar(Long id) {
        if (!ordemServicoRepository.existsById(id)) {
            throw new ResourceNotFoundException("Ordem de Serviço", id);
        }
        ordemServicoRepository.deleteById(id);
    }

    private OrdemServico getById(Long id) {
        return ordemServicoRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Ordem de Serviço", id));
    }
}
