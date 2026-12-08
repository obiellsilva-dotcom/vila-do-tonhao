package br.com.viladotonhao.app;
import static org.junit.Assert.*;
import android.app.AlarmManager;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.Shadows;
import org.robolectric.annotation.Config;
import org.robolectric.shadows.ShadowAlarmManager;
import java.util.Calendar;

/** Aviso do happy hour: agenda para 19h55 de Brasília, mostra a notificação e já agenda o do dia seguinte. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34)
public class AvisosTest {
    static final String LISTA = "[{\"id\":1,\"h\":19,\"m\":55,\"tit\":\"🍻 Happy hour em 5 minutos!\",\"txt\":\"Tudo pela metade\"}]";

    @Test public void agendaMostraEReagenda() {
        Context c = RuntimeEnvironment.getApplication();
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        ShadowAlarmManager sam = Shadows.shadowOf(am);
        Avisos.salvar(c, LISTA);
        ShadowAlarmManager.ScheduledAlarm a = sam.getNextScheduledAlarm();
        assertNotNull("não agendou", a);
        Calendar k = Calendar.getInstance(Avisos.BR); k.setTimeInMillis(a.triggerAtTime);
        assertEquals(19, k.get(Calendar.HOUR_OF_DAY)); assertEquals(55, k.get(Calendar.MINUTE));
        assertTrue(a.triggerAtTime > System.currentTimeMillis());
        assertTrue(a.triggerAtTime - System.currentTimeMillis() <= 24L * 3600 * 1000 + 60000);
        // dispara
        Intent it = Shadows.shadowOf(a.operation).getSavedIntent();
        new Avisos().onReceive(c, it);
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        assertEquals(1, Shadows.shadowOf(nm).getAllNotifications().size());
        assertEquals("🍻 Happy hour em 5 minutos!", Shadows.shadowOf(nm).getAllNotifications().get(0).extras.getString("android.title"));
        assertNotNull("não reagendou para amanhã", sam.getNextScheduledAlarm());
        // desligar cancela
        Avisos.salvar(c, "[]");
        assertNull("não cancelou", sam.getNextScheduledAlarm());
    }

    @Test public void religaDepoisDeReiniciar() {
        Context c = RuntimeEnvironment.getApplication();
        Avisos.salvar(c, LISTA);
        ShadowAlarmManager sam = Shadows.shadowOf((AlarmManager) c.getSystemService(Context.ALARM_SERVICE));
        sam.getScheduledAlarms().clear();
        new Avisos().onReceive(c, new Intent(Intent.ACTION_BOOT_COMPLETED));
        assertNotNull("não religou após reiniciar", sam.getNextScheduledAlarm());
    }
}
