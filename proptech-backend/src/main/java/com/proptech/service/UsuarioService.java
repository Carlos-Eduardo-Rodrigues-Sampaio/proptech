package com.proptech.service;

import com.proptech.dto.UsuarioDTOs;
import com.proptech.entity.Condominio;
import com.proptech.entity.Usuario;
import com.proptech.exception.BusinessException;
import com.proptech.exception.ResourceNotFoundException;
import com.proptech.repository.CondominioRepository;
import com.proptech.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UsuarioService implements UserDetailsService {

    private final UsuarioRepository usuarioRepository;
    private final CondominioRepository condominioRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        return usuarioRepository.findByEmail(email)
            .orElseThrow(() -> new UsernameNotFoundException("Usuário não encontrado: " + email));
    }

    @Transactional(readOnly = true)
    public List<UsuarioDTOs.UsuarioResponse> listarTodos() {
        return usuarioRepository.findAllByAtivoTrue()
            .stream().map(UsuarioDTOs.UsuarioResponse::from).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public UsuarioDTOs.UsuarioResponse buscarPorId(Long id) {
        return UsuarioDTOs.UsuarioResponse.from(getById(id));
    }

    @Transactional
    public UsuarioDTOs.UsuarioResponse criar(UsuarioDTOs.CreateUsuarioRequest request) {
        if (usuarioRepository.existsByEmail(request.email())) {
            throw new BusinessException("Email já cadastrado.");
        }

        Condominio condominio = null;
        if (request.condominioId() != null) {
            condominio = condominioRepository.findById(request.condominioId())
                .orElseThrow(() -> new ResourceNotFoundException("Condomínio", request.condominioId()));
        }

        Usuario usuario = Usuario.builder()
            .nome(request.nome())
            .email(request.email())
            .senha(passwordEncoder.encode(request.senha()))
            .cpf(request.cpf())
            .telefone(request.telefone())
            .endereco(request.endereco())
            .dataNascimento(request.dataNascimento())
            .role(request.role() != null ? request.role() : com.proptech.enums.Role.MORADOR)
            .condominio(condominio)
            .ativo(true)
            .build();

        return UsuarioDTOs.UsuarioResponse.from(usuarioRepository.save(usuario));
    }

    @Transactional
    public UsuarioDTOs.UsuarioResponse atualizar(Long id, UsuarioDTOs.UpdateUsuarioRequest request) {
        Usuario usuario = getById(id);

        if (request.nome() != null)            usuario.setNome(request.nome());
        if (request.cpf() != null)             usuario.setCpf(request.cpf());
        if (request.telefone() != null)        usuario.setTelefone(request.telefone());
        if (request.endereco() != null)        usuario.setEndereco(request.endereco());
        if (request.dataNascimento() != null)  usuario.setDataNascimento(request.dataNascimento());
        if (request.role() != null)            usuario.setRole(request.role());
        if (request.senha() != null && !request.senha().isBlank()) {
            usuario.setSenha(passwordEncoder.encode(request.senha()));
        }
        if (request.condominioId() != null) {
            Condominio c = condominioRepository.findById(request.condominioId())
                .orElseThrow(() -> new ResourceNotFoundException("Condomínio", request.condominioId()));
            usuario.setCondominio(c);
        }

        return UsuarioDTOs.UsuarioResponse.from(usuarioRepository.save(usuario));
    }

    @Transactional
    public void deletar(Long id) {
        Usuario usuario = getById(id);
        usuario.setAtivo(false);
        usuarioRepository.save(usuario);
    }

    private Usuario getById(Long id) {
        return usuarioRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Usuário", id));
    }
}
