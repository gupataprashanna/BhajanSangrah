package org.bhajansangrah.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Prayer and festival reminders. The page gives a list, saved on the phone:
 * [{"id": 1, "minute": 330, "title": "...", "text": "...", "open": "bhajan-name"}].
 * With "dates" ({"2027-01-15": "Maghe Sankranti"}) it speaks only on the day before one of them.
 * Everything works without internet.
 */
public class Reminder extends BroadcastReceiver {
    private static final String CHANNEL = "prayer";
    private static final int LAST_ID = 3;

    @Override
    public void onReceive(Context context, Intent intent) {
        int id = intent.getIntExtra("id", 0);
        JSONObject item = id == 0 ? null : find(context, id);
        if (item != null) {
            show(context, id, item);
        }
        schedule(context); // the next day's; also after the phone restarts, or its clock changes
    }

    /** Saves the list and sets the alarms. */
    static void save(Context context, String list) throws JSONException {
        new JSONArray(list); // refuse anything else
        context.getSharedPreferences("reminders", Context.MODE_PRIVATE).edit().putString("list", list).apply();
        schedule(context);
    }

    /** Whether the phone lets this app speak at the exact minute. */
    static boolean onTime(Context context) {
        return Build.VERSION.SDK_INT < 31
                || ((AlarmManager) context.getSystemService(Context.ALARM_SERVICE)).canScheduleExactAlarms();
    }

    private static JSONArray list(Context context) {
        try {
            return new JSONArray(context.getSharedPreferences("reminders", Context.MODE_PRIVATE).getString("list", "[]"));
        } catch (JSONException damaged) {
            return new JSONArray();
        }
    }

    private static JSONObject find(Context context, int id) {
        JSONArray all = list(context);
        for (int i = 0; i < all.length(); i++) {
            JSONObject item = all.optJSONObject(i);
            if (item != null && item.optInt("id") == id) {
                return item;
            }
        }
        return null;
    }

    private static void schedule(Context context) {
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        for (int id = 1; id <= LAST_ID; id++) {
            PendingIntent alarm = PendingIntent.getBroadcast(context, id,
                    new Intent(context, Reminder.class).putExtra("id", id),
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            JSONObject item = find(context, id);
            if (item == null) {
                alarms.cancel(alarm);
                continue;
            }
            int minute = Math.max(0, Math.min(24 * 60 - 1, item.optInt("minute")));
            Calendar time = Calendar.getInstance();
            time.set(Calendar.HOUR_OF_DAY, minute / 60);
            time.set(Calendar.MINUTE, minute % 60);
            time.set(Calendar.SECOND, 0);
            time.set(Calendar.MILLISECOND, 0);
            if (time.getTimeInMillis() <= System.currentTimeMillis()) {
                time.add(Calendar.DAY_OF_YEAR, 1);
            }
            if (onTime(context)) {
                alarms.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, time.getTimeInMillis(), alarm);
            } else { // the phone may wait up to an hour
                alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, time.getTimeInMillis(), alarm);
            }
        }
    }

    private static void show(Context context, int id, JSONObject item) {
        String title = item.optString("title");
        JSONObject dates = item.optJSONObject("dates");
        if (dates != null) {
            Calendar tomorrow = Calendar.getInstance();
            tomorrow.add(Calendar.DAY_OF_YEAR, 1);
            title = dates.optString(new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(tomorrow.getTime()));
            if (title.isEmpty()) {
                return; // no festival tomorrow
            }
        }
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        Notification.Builder builder;
        if (Build.VERSION.SDK_INT >= 26) {
            manager.createNotificationChannel(new NotificationChannel(CHANNEL,
                    "\u092A\u094D\u0930\u093E\u0930\u094D\u0925\u0928\u093E \u00B7 Prayer", // Prarthana
                    NotificationManager.IMPORTANCE_DEFAULT));
            builder = new Notification.Builder(context, CHANNEL);
        } else {
            builder = new Notification.Builder(context).setDefaults(Notification.DEFAULT_ALL);
        }
        Intent open = new Intent(context, MainActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP)
                .putExtra("open", item.optString("open"));
        manager.notify(id, builder
                .setSmallIcon(R.drawable.bell)
                .setColor(0xFF976924)
                .setContentTitle(title)
                .setContentText(item.optString("text"))
                .setAutoCancel(true)
                .setContentIntent(PendingIntent.getActivity(context, id, open,
                        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE))
                .build());
    }
}
