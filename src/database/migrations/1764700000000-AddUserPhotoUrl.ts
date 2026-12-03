import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

// Foto de perfil (opcional) de los usuarios, guardada en S3.
export class AddUserPhotoUrl1764700000000 implements MigrationInterface {
  name = 'AddUserPhotoUrl1764700000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'SYSTEM_USER',
      new TableColumn({ name: 'photo_url', type: 'varchar', isNullable: true }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('SYSTEM_USER', 'photo_url');
  }
}
