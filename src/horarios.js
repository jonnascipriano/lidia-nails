export const calcularHorarioTermino = (horarioInicio, duracao) => {
    if (typeof horarioInicio !== "string") return null;

    const [horas, minutos] = horarioInicio.split(":").map(Number);
    const duracaoMinutos = Number(duracao);
    if (![horas, minutos, duracaoMinutos].every(Number.isFinite)) return null;

    const totalMinutos = horas * 60 + minutos + duracaoMinutos;
    const horaTermino = String(Math.floor(totalMinutos / 60)).padStart(2, "0");
    const minutoTermino = String(totalMinutos % 60).padStart(2, "0");
    return `${horaTermino}:${minutoTermino}`;
};

const converterParaMinutos = (horario) => {
    if (typeof horario !== "string") return null;

    const [horas, minutos] = horario.split(":").map(Number);
    if (![horas, minutos].every(Number.isFinite)) return null;

    return horas * 60 + minutos;
};

export const obterDuracaoAgendamento = (agendamento, servicos = []) => {
    const duracao = Number(agendamento?.duracao);
    if (Number.isFinite(duracao) && duracao > 0) return duracao;

    const servico = servicos.find((item) => item.nome === agendamento?.servico);
    const tempoEstimado = Number(servico?.tempoEstimado);
    return Number.isFinite(tempoEstimado) && tempoEstimado > 0 ? tempoEstimado : 15;
};

export const filtrarHorariosDisponiveis = ({
    horarios,
    agendamentos,
    data,
    duracao,
    servicos = [],
    agendamentoIgnoradoId = null,
}) => {
    const duracaoMinutos = Number(duracao);
    if (!Number.isFinite(duracaoMinutos) || duracaoMinutos <= 0) return [];

    return horarios.filter((horario) => {
        const inicioNovoAgendamento = converterParaMinutos(horario);
        if (inicioNovoAgendamento === null) return false;

        const fimNovoAgendamento = inicioNovoAgendamento + duracaoMinutos;
        return !agendamentos.some((agendamento) => {
            if (agendamento.data !== data) return false;
            if (agendamentoIgnoradoId !== null && agendamento.id === agendamentoIgnoradoId) return false;

            const inicioAgendado = converterParaMinutos(agendamento.horario);
            if (inicioAgendado === null) return false;

            const fimAgendado = inicioAgendado + obterDuracaoAgendamento(agendamento, servicos);
            return inicioNovoAgendamento < fimAgendado && fimNovoAgendamento > inicioAgendado;
        });
    });
};
