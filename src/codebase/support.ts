export type TicketPriority = "low" | "medium" | "high" | "urgent";
export type TicketStatus = "open" | "in_progress" | "resolved" | "closed";

export interface SupportTicket {
  id: string;
  userId: string;
  subject: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  assignedTo?: string;
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date;
}

export interface TicketComment {
  id: string;
  ticketId: string;
  authorId: string;
  body: string;
  createdAt: Date;
}

const tickets: SupportTicket[] = [];
const comments: TicketComment[] = [];

export function openTicket(
  userId: string,
  subject: string,
  description: string,
  priority: TicketPriority = "medium"
): SupportTicket {
  const ticket: SupportTicket = {
    id: `tkt_${Date.now()}`,
    userId,
    subject,
    description,
    priority,
    status: "open",
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  tickets.push(ticket);
  return ticket;
}

export function assignTicket(ticketId: string, agentId: string): SupportTicket {
  const ticket = tickets.find((t) => t.id === ticketId);
  if (!ticket) throw new Error(`Ticket ${ticketId} not found`);
  ticket.assignedTo = agentId;
  ticket.status = "in_progress";
  ticket.updatedAt = new Date();
  return ticket;
}

export function resolveTicket(ticketId: string, resolution: string): SupportTicket {
  const ticket = tickets.find((t) => t.id === ticketId);
  if (!ticket) throw new Error(`Ticket ${ticketId} not found`);
  if (ticket.status === "closed") {
    throw new Error("Ticket is already closed");
  }
  ticket.status = "resolved";
  ticket.resolvedAt = new Date();
  ticket.updatedAt = new Date();

  addComment(ticketId, ticket.assignedTo ?? "system", `Resolved: ${resolution}`);
  return ticket;
}

export function addComment(ticketId: string, authorId: string, body: string): TicketComment {
  const ticket = tickets.find((t) => t.id === ticketId);
  if (!ticket) throw new Error(`Ticket ${ticketId} not found`);

  const comment: TicketComment = {
    id: `cmt_${Date.now()}`,
    ticketId,
    authorId,
    body,
    createdAt: new Date(),
  };
  comments.push(comment);
  ticket.updatedAt = new Date();
  return comment;
}

export function getOpenTickets(): SupportTicket[] {
  return tickets.filter((t) => t.status === "open" || t.status === "in_progress");
}

export function getTicketsByPriority(priority: TicketPriority): SupportTicket[] {
  return tickets.filter((t) => t.priority === priority);
}

export function getTicketComments(ticketId: string): TicketComment[] {
  return comments.filter((c) => c.ticketId === ticketId);
}
