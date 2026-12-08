package br.com.viladotonhao.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Calendar;
import java.util.TimeZone;

/**
 * Avisos de eventos do jogo (ex.: happy hour às 20h). O próprio celular avisa todo dia no horário de Brasília,
 * mesmo com o jogo fechado, sem servidor de notificação. O jogo manda a lista pelo AndroidNotif.agendar(json).
 */
public class Avisos extends BroadcastReceiver {
    static final String PREFS = "avisos", CANAL = "eventos";
    static final TimeZone BR = TimeZone.getTimeZone("America/Sao_Paulo");

    /** guarda a lista e agenda tudo de novo (lista vazia = desliga) */
    static void salvar(Context c, String json) {
        cancelarTodos(c);
        c.getSharedPreferences(PREFS, 0).edit().putString("lista", json == null ? "[]" : json).apply();
        agendarTodos(c);
    }

    static void agendarTodos(Context c) {
        try {
            JSONArray l = new JSONArray(c.getSharedPreferences(PREFS, 0).getString("lista", "[]"));
            for (int i = 0; i < l.length() && i < 10; i++) agendar(c, l.getJSONObject(i));
        } catch (Throwable e) { }
    }

    static void cancelarTodos(Context c) {
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            JSONArray l = new JSONArray(c.getSharedPreferences(PREFS, 0).getString("lista", "[]"));
            for (int i = 0; i < l.length(); i++) am.cancel(pendente(c, l.getJSONObject(i)));
        } catch (Throwable e) { }
    }

    private static PendingIntent pendente(Context c, JSONObject a) {
        Intent it = new Intent(c, Avisos.class);
        it.putExtra("id", a.optInt("id", 1));
        it.putExtra("tit", a.optString("tit", "Vila do Tonhão"));
        it.putExtra("txt", a.optString("txt", ""));
        it.putExtra("h", a.optInt("h", 19));
        it.putExtra("m", a.optInt("m", 55));
        return PendingIntent.getBroadcast(c, 1000 + a.optInt("id", 1), it, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** próximo horário h:m em Brasília (hoje, se ainda não passou; senão amanhã) */
    static long proximo(int h, int m) {
        Calendar k = Calendar.getInstance(BR);
        k.set(Calendar.HOUR_OF_DAY, h); k.set(Calendar.MINUTE, m); k.set(Calendar.SECOND, 0); k.set(Calendar.MILLISECOND, 0);
        if (k.getTimeInMillis() <= System.currentTimeMillis() + 30000) k.add(Calendar.DAY_OF_YEAR, 1);
        return k.getTimeInMillis();
    }

    private static void agendar(Context c, JSONObject a) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        long t = proximo(a.optInt("h", 19), a.optInt("m", 55));
        PendingIntent p = pendente(c, a);
        // horário aproximado (pode variar uns minutos): não precisa da permissão de "alarme exato"
        if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p);
        else am.set(AlarmManager.RTC_WAKEUP, t, p);
    }

    @Override
    public void onReceive(Context c, Intent it) {
        String acao = it.getAction();
        if (Intent.ACTION_BOOT_COMPLETED.equals(acao) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(acao)) { agendarTodos(c); return; }
        mostrar(c, it.getIntExtra("id", 1), it.getStringExtra("tit"), it.getStringExtra("txt"));
        // agenda o de amanhã
        try {
            JSONObject a = new JSONObject();
            a.put("id", it.getIntExtra("id", 1)); a.put("tit", it.getStringExtra("tit")); a.put("txt", it.getStringExtra("txt"));
            a.put("h", it.getIntExtra("h", 19)); a.put("m", it.getIntExtra("m", 55));
            agendar(c, a);
        } catch (Throwable e) { }
    }

    static void mostrar(Context c, int id, String tit, String txt) {
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel(CANAL) == null) {
                NotificationChannel ch = new NotificationChannel(CANAL, "Eventos da Vila", NotificationManager.IMPORTANCE_DEFAULT);
                ch.setDescription("Happy hour e outros eventos da cidade");
                nm.createNotificationChannel(ch);
            }
            Intent abre = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            PendingIntent pa = PendingIntent.getActivity(c, 2000 + id, abre, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CANAL) : new Notification.Builder(c);
            b.setSmallIcon(R.drawable.ic_aviso).setContentTitle(tit).setContentText(txt)
             .setStyle(new Notification.BigTextStyle().bigText(txt)).setAutoCancel(true).setContentIntent(pa)
             .setColor(0xFFFFB020);
            nm.notify(id, b.build());
        } catch (Throwable e) { }
    }
}
