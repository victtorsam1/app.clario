export const MESSAGE_TEMPLATES = {
  confirmado: "Olá [NOME], aqui é do Clario. Sua consulta está confirmada para o dia [DATA] às [HORA]. Te esperamos!",
  lembrete: "Olá [NOME], passando para lembrar da sua consulta amanhã às [HORA]. Caso precise desmarcar, nos avise!",
  atrasado: "Olá [NOME], notamos uma pendência em seu cadastro referente ao procedimento [PROCEDIMENTO]. Como podemos ajudar a regularizar?",
  agendado: "Olá [NOME], sua consulta para [PROCEDIMENTO] foi agendada com sucesso para o dia [DATA] às [HORA]."
};

export const getWhatsAppLink = (phone: string, text: string) => {
  const cleanPhone = phone.replace(/\D/g, '');
  return `https://wa.me/55${cleanPhone}?text=${encodeURIComponent(text)}`;
};
