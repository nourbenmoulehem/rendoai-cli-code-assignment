export type ReservationStatus = "pending" | "confirmed" | "cancelled" | "completed";

export interface Reservation {
  id: string;
  userId: string;
  resourceId: string;
  startTime: Date;
  endTime: Date;
  status: ReservationStatus;
  notes?: string;
  createdAt: Date;
}

const reservations: Reservation[] = [];

export function createReservation(
  userId: string,
  resourceId: string,
  startTime: Date,
  endTime: Date,
  notes?: string
): Reservation {
  if (endTime <= startTime) {
    throw new Error("End time must be after start time");
  }

  const conflict = reservations.find(
    (r) =>
      r.resourceId === resourceId &&
      r.status !== "cancelled" &&
      r.startTime < endTime &&
      r.endTime > startTime
  );

  if (conflict) {
    throw new Error(`Resource ${resourceId} is already booked during that time`);
  }

  const reservation: Reservation = {
    id: `res_${Date.now()}`,
    userId,
    resourceId,
    startTime,
    endTime,
    status: "pending",
    notes,
    createdAt: new Date(),
  };

  reservations.push(reservation);
  return reservation;
}

export function confirmReservation(id: string): Reservation {
  const reservation = reservations.find((r) => r.id === id);
  if (!reservation) throw new Error(`Reservation ${id} not found`);
  if (reservation.status !== "pending") {
    throw new Error(`Only pending reservations can be confirmed`);
  }
  reservation.status = "confirmed";
  return reservation;
}

export function cancelReservation(id: string, reason?: string): Reservation {
  const reservation = reservations.find((r) => r.id === id);
  if (!reservation) throw new Error(`Reservation ${id} not found`);
  if (reservation.status === "completed") {
    throw new Error("Cannot cancel a completed reservation");
  }
  reservation.status = "cancelled";
  if (reason) reservation.notes = reason;
  return reservation;
}

export function getReservationsByUser(userId: string): Reservation[] {
  return reservations.filter((r) => r.userId === userId);
}

export function getUpcomingReservations(): Reservation[] {
  const now = new Date();
  return reservations.filter(
    (r) => r.startTime > now && r.status === "confirmed"
  );
}
