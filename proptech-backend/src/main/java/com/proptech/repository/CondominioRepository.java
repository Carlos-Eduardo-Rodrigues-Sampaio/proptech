package com.proptech.repository;

import com.proptech.entity.Condominio;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CondominioRepository extends JpaRepository<Condominio, Long> {
    boolean existsByCnpj(String cnpj);
}
