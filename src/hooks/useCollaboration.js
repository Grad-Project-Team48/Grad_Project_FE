import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useSelector } from 'react-redux';
import { useDialog } from '../context/DialogContext';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL ?? 'http://localhost:4000';

const EVENTS = {
  ROOM_JOIN: 'room:join',
  ROOM_LEAVE: 'room:leave',
  ROOM_JOINED: 'room:joined',
  ROOM_USER_JOINED: 'room:user-joined',
  ROOM_USER_LEFT: 'room:user-left',
  PRESENCE_UPDATE: 'presence:update',
  CURSOR_MOVE: 'cursor:move',
  CURSOR_MOVED: 'cursor:moved',
  PRESENCE_SYNC: 'presence:sync',
  PRESENCE_UPDATED: 'presence:updated',
  AREA_LOCK: 'area:lock',
  AREA_UNLOCK: 'area:unlock',
  AREA_LOCKED: 'area:locked',
  AREA_UNLOCKED: 'area:unlocked',
  AREA_CHANGE: 'area:change',
  AREA_CHANGED: 'area:changed',
  AREA_STATE_SYNC: 'area:state-sync',
};

export function useCollaboration(docId, { onAreaChanged } = {}) {
  const { showAlert } = useDialog();
  const socketRef = useRef(null);
  const usersRef = useRef([]);
  const onAreaChangedRef = useRef(onAreaChanged);
  onAreaChangedRef.current = onAreaChanged;
  const accessToken = useSelector((state) => state.auth.accessToken);
  const user = useSelector((state) => state.auth.user);

  const [users, setUsers] = useState([]);
  const [cursors, setCursors] = useState({});
  const [locks, setLocks] = useState({});
  const [sessionToken, setSessionToken] = useState(null);

  const roomId = `doc:${docId}`;

  useEffect(() => {
    if (!docId || !accessToken) return;

    let socket;
    const initSocket = async () => {
      try {
        socket = io(SOCKET_URL, {
          auth: { token: localStorage.getItem('accessToken') },
        });
        socketRef.current = socket;
      } catch (err) {
        await showAlert('협업 서버에 연결할 수 없습니다.');
        return;
      }
      socket.on('connect_error', async (err) => {
        await showAlert('협업 서버에 연결할 수 없습니다.');
      });

      socket.emit(EVENTS.ROOM_JOIN, {
        roomId,
        sessionToken: sessionToken ?? undefined,
      });

      socket.on(EVENTS.ROOM_JOINED, (event) => {
        setUsers(event.payload.users);
        usersRef.current = event.payload.users;
        setSessionToken(event.payload.sessionToken);
      });

      socket.on(EVENTS.ROOM_USER_JOINED, (event) => {
        setUsers((prev) => {
          const next = [
            ...prev.filter((u) => u.userId !== event.payload.user.userId),
            event.payload.user,
          ];
          usersRef.current = next;
          return next;
        });
      });

      socket.on(EVENTS.ROOM_USER_LEFT, (event) => {
        setUsers((prev) => {
          const next = prev.filter(
            (u) => u.userId !== event.payload.user.userId,
          );
          usersRef.current = next;
          return next;
        });
        setCursors((prev) => {
          const next = { ...prev };
          delete next[event.payload.user.userId];
          return next;
        });
      });

      socket.on(EVENTS.CURSOR_MOVED, (event) => {
        setCursors((prev) => ({
          ...prev,
          [event.payload.userId]: {
            ...event.payload.cursor,
            userName: event.payload.userName,
          },
        }));
      });

      socket.on(EVENTS.AREA_CHANGED, (event) => {
        const { areaId, changes } = event.payload;
        onAreaChangedRef.current?.(areaId, changes);
      });

      socket.on(EVENTS.AREA_STATE_SYNC, (event) => {
        setLocks(event.payload.locks ?? {});
      });

      socket.on(EVENTS.AREA_LOCKED, (event) => {
        const { areaId, lock, denied } = event.payload;
        if (!denied) {
          const lockedUser = usersRef.current.find(
            (u) => u.userId === lock.userId,
          );
          setLocks((prev) => ({
            ...prev,
            [areaId]: {
              ...lock,
              userName: lockedUser?.userName ?? lock.userId,
            },
          }));
        }
      });

      socket.on(EVENTS.AREA_UNLOCKED, (event) => {
        const { areaId } = event.payload;
        setLocks((prev) => {
          const next = { ...prev };
          delete next[areaId];
          return next;
        });
      });
    };

    initSocket();

    return () => {
      if (socketRef.current) {
        socketRef.current.emit(EVENTS.ROOM_LEAVE, { roomId });
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [docId, accessToken]);

  const sendCursorMove = useCallback(
    (x, y, areaId = null) => {
      socketRef.current?.emit(EVENTS.CURSOR_MOVE, {
        roomId,
        cursor: { x, y, areaId },
      });
    },
    [roomId],
  );

  const lockArea = useCallback(
    (areaId) => {
      socketRef.current?.emit(EVENTS.AREA_LOCK, { roomId, areaId });
    },
    [roomId],
  );

  const unlockArea = useCallback(
    (areaId) => {
      socketRef.current?.emit(EVENTS.AREA_UNLOCK, { roomId, areaId });
    },
    [roomId],
  );

  const sendAreaChange = useCallback(
    (areaId, changes) => {
      socketRef.current?.emit(EVENTS.AREA_CHANGE, { roomId, areaId, changes });
    },
    [roomId],
  );

  const isAreaLocked = useCallback(
    (areaId) => {
      const lock = locks[areaId];
      if (!lock) return false;
      return lock.userId !== String(user?.id);
    },
    [locks, user],
  );

  const getLockedBy = useCallback(
    (areaId) => {
      const lock = locks[areaId];
      if (!lock) return null;
      // 입장 시 받은 잠금(state sync)에는 userName 이 없으므로 참여자 목록에서 찾는다
      return (
        lock.userName ??
        users.find((u) => u.userId === lock.userId)?.userName ??
        '다른 사용자'
      );
    },
    [locks, users],
  );

  return {
    users,
    cursors,
    locks,
    sendCursorMove,
    lockArea,
    unlockArea,
    sendAreaChange,
    isAreaLocked,
    getLockedBy,
  };
}
