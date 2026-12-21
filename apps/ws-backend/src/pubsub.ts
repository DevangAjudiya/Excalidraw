
import websocket from "ws";
import { redisSubscriber } from "./redis";

interface RoomUser {
    ws:  websocket.WebSocket;
    rooms: string[];
}

let localUsers: RoomUser[] = [];

export function setLocalUsers(users: RoomUser[]) {
    localUsers = users;
}

export async function subscribeToRoomEvents() {
    await redisSubscriber.pSubscribe(
        "room:*",
        (message, channel) => {
            const roomId = channel.slice("room:".length);

            localUsers.forEach(user => {
                if (
                    user.rooms.includes(roomId) &&
                    user.ws.readyState === websocket.OPEN
                ) {
                    user.ws.send(message);
                }
            });
        }
    );

    console.log("Subscribed to Redis room events");
}
