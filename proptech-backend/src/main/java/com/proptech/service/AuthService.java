package com.proptech.service;

import com.proptech.dto.AuthDTOs;
import com.proptech.dto.UsuarioDTOs;
import com.proptech.entity.Condominio;
import com.proptech.entity.Usuario;
import com.proptech.enums.Role;
import com.proptech.exception.BusinessException;
import com.proptech.repository.CondominioRepository;
import com.proptech.repository.UsuarioRepository;
import com.proptech.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final CondominioRepository condominioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;

    public AuthDTOs.AuthResponse login(AuthDTOs.LoginRequest request) {
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.email(), request.senha())
        );
        Usuario usuario = usuarioRepository.findByEmail(request.email())
            .orElseThrow(() -> new BusinessException("Usuário não encontrado."));

        String token = jwtUtil.generateToken(usuario);
        return new AuthDTOs.AuthResponse(token, UsuarioDTOs.UsuarioResponse.from(usuario));
    }

    @Transactional
    public AuthDTOs.AuthResponse register(AuthDTOs.RegisterRequest request) {
        if (usuarioRepository.existsByEmail(request.email())) {
            throw new BusinessException("Email já cadastrado.");
        }

        // Associa ao primeiro condomínio ativo por padrão (fluxo de auto-cadastro)
        Condominio condominio = condominioRepository.findAll().stream()
            .filter(c -> c.getStatus().name().equals("ATIVO"))
            .findFirst()
            .orElse(null);

        Usuario usuario = Usuario.builder()
            .nome(request.nome())
            .email(request.email())
            .senha(passwordEncoder.encode(request.senha()))
            .cpf(request.cpf())
            .telefone(request.telefone())
            .endereco(request.endereco())
            .dataNascimento(request.dataNascimento())
            .role(Role.MORADOR)
            .condominio(condominio)
            .ativo(true)
            .build();

        usuarioRepository.save(usuario);

        String token = jwtUtil.generateToken(usuario);
        return new AuthDTOs.AuthResponse(token, UsuarioDTOs.UsuarioResponse.from(usuario));
    }
}
