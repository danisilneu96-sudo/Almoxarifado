from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('estoque', '0002_perfil'),
    ]

    operations = [
        migrations.AddField(
            model_name='movimentacao',
            name='projeto',
            field=models.CharField(blank=True, max_length=120),
        ),
    ]
