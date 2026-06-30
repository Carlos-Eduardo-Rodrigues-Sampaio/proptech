package com.proptech.service;

import com.proptech.dto.CondominioDTOs;
import com.proptech.entity.Condominio;
import com.proptech.enums.StatusCondominio;
import com.proptech.exception.BusinessException;
import com.proptech.exception.ResourceNotFoundException;
import com.proptech.repository.CondominioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CondominioService {

    private final CondominioRepository condominioRepository;

    @Transactional(readOnly = true)
    public List<CondominioDTOs.CondominioResponse> listarTodos() {
        return condominioRepository.findAll()
            .stream().map(CondominioDTOs.CondominioResponse::from).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CondominioDTOs.CondominioResponse buscarPorId(Long id) {
        return CondominioDTOs.CondominioResponse.from(getById(id));
    }

    @Transactional
    public CondominioDTOs.CondominioResponse criar(CondominioDTOs.CreateCondominioRequest request) {
        if (condominioRepository.existsByCnpj(request.cnpj())) {
            throw new BusinessException("CNPJ já cadastrado.");
        }
        Condominio c = Condominio.builder()
            .nome(request.nome())
            .cnpj(request.cnpj())
            .endereco(request.endereco())
            .status(request.status() != null ? request.status() : StatusCondominio.ATIVO)
            .build();
        return CondominioDTOs.CondominioResponse.from(condominioRepository.save(c));
    }

    @Transactional
    public CondominioDTOs.CondominioResponse atualizar(Long id, CondominioDTOs.UpdateCondominioRequest request) {
        Condominio c = getById(id);
        if (request.nome() != null)    c.setNome(request.nome());
        if (request.endereco() != null) c.setEndereco(request.endereco());
        if (request.status() != null)  c.setStatus(request.status());
        if (request.cnpj() != null && !request.cnpj().equals(c.getCnpj())) {
            if (condominioRepository.existsByCnpj(request.cnpj())) {
                throw new BusinessException("CNPJ já cadastrado.");
            }
            c.setCnpj(request.cnpj());
        }
        return CondominioDTOs.CondominioResponse.from(condominioRepository.save(c));
    }

    @Transactional
    public void deletar(Long id) {
        if (!condominioRepository.existsById(id)) {
            throw new ResourceNotFoundException("Condomínio", id);
        }
        condominioRepository.deleteById(id);
    }

    private Condominio getById(Long id) {
        return condominioRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Condomínio", id));
    }
}
