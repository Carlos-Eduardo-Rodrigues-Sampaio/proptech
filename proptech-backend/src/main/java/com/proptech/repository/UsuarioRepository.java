package com.proptech.repository;

import com.proptech.entity.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.List;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByEmail(String email);
    boolean existsByEmail(String email);
    boolean existsByCpf(String cpf);
    List<Usuario> findAllByAtivoTrue();
    List<Usuario> findByCondominioIdAndAtivoTrue(Long condominioId);
}
