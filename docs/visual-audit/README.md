# Visual audit — game states

Branch fix/visual-audit-states. States captured via ?demo=N scenarios (client/demoSnapshot.ts) plus the real lobby. Before = b6967d8, after = this branch tip.

- Lobby: before/01-lobby.png -> after/01-lobby.png
- My turn (6 asides, wards, forecast): before/s1-myturn.png -> after/s1-myturn.png
- Opponent turn: before/s2-oppturn.png -> after/s2-oppturn.png
- Defeat overlay: before/s3-defeat.png -> after/s3-defeat.png
- Victory overlay: before/s4-victory.png -> after/s4-victory.png
- Ward hover enlarge: before/05-ward-hover.png -> after/05-ward-hover.png

Reproduce: ?demo=1 my turn, ?demo=2 opponent turn, ?demo=3 defeat, ?demo=4 victory. Lobby at /.
