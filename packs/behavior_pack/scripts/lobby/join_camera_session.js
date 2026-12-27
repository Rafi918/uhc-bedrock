// Pure join-camera session tracker. No Minecraft imports.
// lobby_menus.js owns the actual camera calls and run handles.

export function createJoinCameraSessions(moveThreshold = 0.45) {
  const sessions = new Map();

  function start(playerKey, origin) {
    if (!playerKey) return false;
    sessions.set(playerKey, {
      origin: { x: origin.x, y: origin.y, z: origin.z },
      intervalId: null,
      timeoutId: null,
    });
    return true;
  }

  function attachRuns(playerKey, intervalId, timeoutId) {
    const session = sessions.get(playerKey);
    if (!session) return false;
    session.intervalId = intervalId;
    session.timeoutId = timeoutId;
    return true;
  }

  function movedBeyondThreshold(playerKey, location) {
    const session = sessions.get(playerKey);
    if (!session || !location) return false;
    const dx = location.x - session.origin.x;
    const dy = location.y - session.origin.y;
    const dz = location.z - session.origin.z;
    return (dx * dx + dy * dy + dz * dz) > (moveThreshold * moveThreshold);
  }

  function take(playerKey) {
    const session = sessions.get(playerKey) ?? null;
    if (session) sessions.delete(playerKey);
    return session;
  }

  function has(playerKey) {
    return sessions.has(playerKey);
  }

  function activeCount() {
    return sessions.size;
  }

  function keys() {
    return [...sessions.keys()];
  }

  return {
    start,
    attachRuns,
    movedBeyondThreshold,
    take,
    has,
    activeCount,
    keys,
  };
}
