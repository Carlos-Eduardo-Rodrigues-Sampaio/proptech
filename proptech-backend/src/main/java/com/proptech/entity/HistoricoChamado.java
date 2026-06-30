package com.proptech.entity;

import com.proptech.enums.StatusChamado;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "historico_chamados")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class HistoricoChamado {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "chamado_id", nullable = false)
    private Chamado chamado;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatusChamado status;

    @Column(length = 500)
    private String obs;

    @CreationTimestamp
    @Column(name = "data", updatable = false)
    private LocalDateTime data;
}
